import { icon } from './icons.js'
import { filesIn } from './storage.js'

export function renderFileTree(list, workspace, {openFile, fileOptions, folderOptions, toggleFolder, move}) {
  list.replaceChildren()
  let dragged = null
  let marked = null
  function clearMark() {
    if (marked) delete marked.dataset.drop
    marked = null
  }
  function dropTarget(node, folderId, anchor = null) {
    function position(event) {
      const rect = node.getBoundingClientRect()
      return anchor ? (event.clientY < rect.top + rect.height / 2 ? 'before' : 'after') : 'inside'
    }
    node.ondragover = event => {
      if (!dragged || dragged === anchor) return
      event.preventDefault()
      event.dataTransfer.dropEffect = 'move'
      clearMark()
      marked = node
      node.dataset.drop = position(event)
    }
    node.ondragleave = event => {
      if (marked === node && !node.contains(event.relatedTarget)) clearMark()
    }
    node.ondrop = event => {
      if (!dragged || dragged === anchor) return
      event.preventDefault()
      clearMark()
      move(dragged, folderId, anchor, position(event) === 'after')
    }
  }
  function optionsButton(label, action) {
    const button = document.createElement('button')
    button.className = 'icon small file-options'
    button.title = label
    button.setAttribute('aria-label', label)
    button.append(icon('ellipsis'))
    button.onclick = action
    return button
  }
  function namedButton(name, symbol) {
    const button = document.createElement('button')
    button.className = 'file-link'
    button.title = name
    const label = document.createElement('span')
    label.textContent = name
    button.append(icon(symbol), label)
    return button
  }
  function appendFile(group, file) {
    const row = document.createElement('div')
    row.className = 'file-row'
    row.draggable = true
    row.ondragstart = event => {
      dragged = file
      event.dataTransfer.setData('text/plain', file.name)
      event.dataTransfer.effectAllowed = 'move'
    }
    row.ondragend = () => {dragged = null; clearMark()}
    dropTarget(row, file.folderId ?? null, file)
    const button = namedButton(file.name, 'file-code-2')
    if (file.id === workspace.active) {
      button.classList.add('active')
      button.setAttribute('aria-current', 'true')
    }
    button.onclick = () => openFile(file)
    row.append(button, optionsButton('Quản lý ' + file.name, () => fileOptions(file)))
    group.append(row)
  }
  for (const folder of [null, ...workspace.folders]) {
    const id = folder?.id ?? null
    const group = document.createElement('div')
    if (workspace.folders.length) {
      const head = document.createElement('div')
      head.className = 'folder-head'
      if (folder) {
        const button = namedButton(folder.name, folder.collapsed ? 'folder' : 'folder-open')
        button.setAttribute('aria-expanded', String(!folder.collapsed))
        button.onclick = () => {toggleFolder(folder); list.querySelectorAll('.folder-head .file-link')[workspace.folders.indexOf(folder)]?.focus()}
        head.append(button, optionsButton('Quản lý thư mục ' + folder.name, () => folderOptions(folder)))
        group.className = 'folder-group'
      } else {
        head.classList.add('root-drop')
        head.textContent = 'Ngoài thư mục'
      }
      dropTarget(head, id)
      group.append(head)
    }
    if (!folder?.collapsed) {
      for (const file of filesIn(workspace, id)) appendFile(group, file)
    }
    list.append(group)
  }
}
