const compare = new Intl.Collator('vi', {numeric:true})
const sample = {name:'/bien-a', code:'a=int(input("nhập a:"))'}
export const snippetKey = name => name.normalize('NFC').toLocaleLowerCase('vi')

export function snippetName(value) {
  const name = value.trim().normalize('NFC').replace(/^\//,'')
  return /^[\p{L}\p{N}_-][\p{L}\p{M}\p{N}_-]*$/u.test(name) ? '/' + name : null
}

export class SnippetStore {
  entries = []
  byName = new Map()
  async database() {
    if (!this.connection) {
      this.connection = new Promise((resolve,reject) => {
        const request = indexedDB.open('at-python.snippets',1)
        request.onupgradeneeded = () => {
          const table = request.result.createObjectStore('snippets',{keyPath:'key'})
          table.add({...sample,key:snippetKey(sample.name)})
        }
        request.onsuccess = () => {
          const db = request.result
          db.onversionchange = () => {db.close(); this.connection = null}
          resolve(db)
        }
        request.onerror = () => reject(request.error)
      }).catch(error => {this.connection = null; throw error})
    }
    return this.connection
  }
  async refresh() {
    const db = await this.database()
    const records = await new Promise((resolve,reject) => {
      const request = db.transaction('snippets').objectStore('snippets').getAll()
      request.onsuccess = () => resolve(request.result)
      request.onerror = () => reject(request.error)
    })
    this.entries = records.sort((a,b) => compare.compare(a.name,b.name))
    this.byName = new Map(records.map(record => [record.key,record]))
  }
  // Check the version being edited and reserve the new name in one transaction.
  async change(original, replacement) {
    const db = await this.database()
    await new Promise((resolve,reject) => {
      const tx = db.transaction('snippets','readwrite')
      const table = tx.objectStore('snippets')
      let conflict = false
      tx.oncomplete = resolve
      tx.onabort = () => {
        if (conflict) reject(Error('Lệnh đã thay đổi ở thẻ khác. Mở lại danh sách để xem bản mới.'))
        else if (tx.error?.name === 'ConstraintError') reject(Error('Tên gọi này đã được dùng. Hãy chọn tên khác.'))
        else reject(Error('Chưa lưu được thay đổi. Hãy kiểm tra dung lượng và quyền lưu dữ liệu của trình duyệt.'))
      }
      const next = replacement && {...replacement,key:snippetKey(replacement.name)}
      if (!original) {table.add(next); return}
      const check = table.get(original.key)
      check.onsuccess = () => {
        if (check.result?.name !== original.name || check.result?.code !== original.code) {
          conflict = true; tx.abort(); return
        }
        if (!next || next.key !== original.key) table.delete(original.key)
        if (next?.key === original.key) table.put(next)
        else if (next) table.add(next)
      }
    })
    await this.refresh()
  }
}
