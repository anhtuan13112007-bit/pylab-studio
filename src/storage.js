import { starter } from './examples.js'

const KEY = 'pylab.workspace.v1'
export function readWorkspace() {
  try {
    const item = JSON.parse(localStorage.getItem(KEY))
    if (item?.version === 1 && Array.isArray(item.files)) {
      const files = item.files.filter(f => f && typeof f.id==='string' && typeof f.name==='string' && !/[\\/]/.test(f.name) && typeof f.code==='string')
      const folders = Array.isArray(item.folders) ? item.folders.filter(f => f && typeof f.id === 'string' && f.id && typeof f.name === 'string') : []
      const folderIds = new Set(folders.map(folder => folder.id))
      for (const file of files) {
        if (!folderIds.has(file.folderId)) file.folderId = null
      }
      if (files.length) return {version:1, files, folders, requirements:typeof item.requirements==='string'?item.requirements:'', active:files.some(f=>f.id===item.active)?item.active:files[0].id}
    }
  } catch { /* Unavailable storage opens a new workspace in memory. */ }
  return {version:1, files:[{...starter,id:'main',folderId:null}],folders:[],active:'main',requirements:''}
}
export function writeWorkspace(workspace) {
  try { localStorage.setItem(KEY, JSON.stringify(workspace)); return true }
  catch { return false }
}
export function validName(value) {
  if (typeof value !== 'string') return null
  const base = value.trim().replace(/\.py$/i,'')
  return base && base.length<=76 && !/[<>:"/\\|?*\u0000-\u001f]/.test(base) && !/[. ]$/.test(base) && !/^(con|prn|aux|nul|conin\$|conout\$|com[1-9¹²³]|lpt[1-9¹²³])(\.|$)/i.test(base) ? base+'.py' : null
}
export function availableName(name, files) {
  const taken = new Set(files.map(f=>f.name.toLowerCase()))
  let candidate = name, n = 2
  while (taken.has(candidate.toLowerCase())) {
    candidate = name.slice(0,-3) + '_' + n + '.py'
    n += 1
  }
  return candidate
}

export function filesIn(workspace, folderId) {
  return workspace.files.filter(file => (file.folderId ?? null) === folderId)
}

export function moveFile(workspace, file, folderId, anchor = null, after = false) {
  if (anchor === file) return
  if (filesIn(workspace, folderId).some(other => other !== file && other.name.toLowerCase() === file.name.toLowerCase())) {
    throw Error('Thư mục đích đã có tệp cùng tên. Hãy đổi tên một trong hai tệp.')
  }
  const files = workspace.files.filter(other => other !== file)
  const index = anchor ? files.indexOf(anchor) + Number(after) : files.length
  files.splice(index, 0, file)
  file.folderId = folderId
  workspace.files = files
}
