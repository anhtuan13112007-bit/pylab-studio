import {snippetGroup, snippetKey, snippetName} from './snippet-store.js'

export function setupSnippetDialog({store, editor, dialog, modal, elem, notify}) {
  const channel = typeof BroadcastChannel === 'function' ? new BroadcastChannel('at-python.snippets') : null
  let renderList
  modal.addEventListener('close',() => {if (!modal.open) renderList = null})
  async function refresh() {
    await store.refresh()
    renderList?.()
  }
  const refreshQuietly = () => refresh().catch(() => {})
  channel?.addEventListener('message',refreshQuietly)
  window.addEventListener('focus',refreshQuietly)
  refreshQuietly()

  function button(label,style,action) {
    const node = elem('button',style,label)
    node.type = 'button'; node.onclick = action
    return node
  }
  function edit(original,selectedCode = '') {
    renderList = null
    const body = elem('div','workspace-fields')
    const nameLabel = elem('label','','Tên gọi')
    const name = elem('input')
    name.required = true; name.autocomplete = 'off'; name.spellcheck = false
    name.placeholder = '/ten-cho-doan-code'; name.value = original?.name ?? ''
    const codeLabel = elem('label','','Đoạn mã Python')
    const code = elem('textarea','snippet-code')
    code.rows = 7; code.required = true; code.spellcheck = false
    code.value = original?.code ?? selectedCode
    const error = elem('p','snippet-error')
    error.setAttribute('role','alert')
    nameLabel.append(name); codeLabel.append(code); body.append(nameLabel,codeLabel,error)
    let saving = false
    if (original) {
      body.append(button('Xóa lệnh','snippet-delete',() => {
        if (saving) return
        const message = elem('p','','Xóa ' + original.name + ' khỏi các lệnh đã lưu?')
        dialog('Xóa lệnh gọi tắt',message,[['cancel','Giữ lệnh','secondary'],['remove','Xóa lệnh','primary']],async () => {
          if (saving) return
          saving = true
          try {
            await store.change(original,null)
            channel?.postMessage('changed')
            if (modal.open && message.isConnected) openList()
          } catch (err) {message.textContent = err.message}
          finally {saving = false}
        })
      }))
    }
    dialog(original ? 'Sửa lệnh gọi tắt' : 'Tạo lệnh gọi tắt',body,
      [['cancel','Hủy','secondary'],['save','Lưu lệnh','primary']],async () => {
        if (saving) return
        const alias = snippetName(name.value)
        if (!alias) {error.textContent = 'Tên gọi có thể chứa chữ, số, dấu gạch ngang và gạch dưới.'; name.focus(); return}
        if (!code.value.trim()) {error.textContent = 'Hãy nhập đoạn mã Python cần lưu.'; code.focus(); return}
        saving = true
        try {
          await store.change(original,{name:alias,code:code.value})
          channel?.postMessage('changed')
          if (modal.open && body.isConnected) {openList(); notify('Đã lưu ' + alias)}
        } catch (err) {error.textContent = err.message}
        finally {saving = false}
      })
  }
  function openList() {
    const selected = editor.selection()
    const body = elem('div','workspace-fields')
    body.append(elem('p','','Gõ / trên một dòng để xem lệnh có sao trước. Gõ đúng tên rồi nhấn Tab để chèn.'))
    const search = elem('input')
    search.type = 'search'; search.placeholder = 'Tìm tên gọi (phân biệt hoa, thường)…'; search.setAttribute('aria-label','Tìm tên gọi')
    const list = elem('ul','snippet-list')
    const message = elem('p','snippet-empty')
    message.setAttribute('role','status')
    body.append(search,list,message)
    function draw() {
      const query = snippetKey(search.value.trim())
      const rows = document.createDocumentFragment()
      let lastGroup
      for (const entry of store.entries) {
        if (!entry.key.includes(query)) continue
        const group = snippetGroup(entry.name)
        if (group !== lastGroup) {
          const divider = elem('li','snippet-divider',group)
          divider.setAttribute('aria-label','Nhóm '+group)
          rows.append(divider)
          lastGroup = group
        }
        const row = elem('li','snippet-row')
        const title = elem('div','snippet-summary')
        title.append(elem('code','',entry.name),elem('small','',entry.code.split('\n',1)[0]))
        const insert = button('Chèn','secondary',() => {modal.close(); editor.insertSnippet(entry.code)})
        const change = button('Sửa','secondary',() => edit(entry))
        insert.setAttribute('aria-label','Chèn '+entry.name)
        change.setAttribute('aria-label','Sửa '+entry.name)
        const star = button(entry.favorite ? '★' : '☆','snippet-star',async () => {
          if (star.disabled) return
          star.disabled = true
          try {
            await store.change(entry,{...entry,favorite:!entry.favorite})
            channel?.postMessage('changed')
            if (body.isConnected) {
              draw()
              const next = [...list.querySelectorAll('.snippet-star')].find(node => node.dataset.key === entry.key)
              next?.focus({preventScroll:true})
            }
          } catch (err) {star.disabled = false; notify(err.message); refreshQuietly()}
        })
        star.dataset.key = entry.key
        star.title = (entry.favorite ? 'Bỏ yêu thích ' : 'Yêu thích ')+entry.name
        star.setAttribute('aria-label','Yêu thích '+entry.name)
        star.setAttribute('aria-pressed',String(!!entry.favorite))
        row.append(star,title,insert,change);rows.append(row)
      }
      list.replaceChildren(rows)
      message.textContent = list.childElementCount ? '' : (query ? 'Chưa có tên gọi phù hợp.' : 'Chưa có lệnh. Chọn Tạo lệnh để lưu đoạn mã đầu tiên.')
    }
    renderList = () => {if (body.isConnected && modal.open) draw()}
    search.oninput = draw
    dialog('Gọi tắt lệnh',body,[['cancel','Đóng','secondary'],['new','Tạo lệnh','primary']],() => edit(null,selected))
    draw()
    refresh().catch(() => {message.textContent = 'Chưa mở được bộ nhớ lệnh. Hãy kiểm tra quyền lưu dữ liệu của trang.'})
  }
  document.getElementById('snippets').onclick = openList
}
