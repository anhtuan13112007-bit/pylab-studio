import { hint } from './python-lint-rules.js'

const waiting = new Map()
let worker, nextID = 0

function stopChecker() {
  worker?.terminate()
  worker = null
  for (const resolve of waiting.values()) resolve(null)
  waiting.clear()
}

function inspect(code) {
  if (!worker) {
    worker = new Worker(new URL('./python-lint-worker.js', import.meta.url), {type:'module'})
    worker.onerror = stopChecker
    worker.onmessageerror = stopChecker
    worker.onmessage = ({data}) => {
      if (data.failed) {stopChecker();return}
      waiting.get(data.id)?.(data.issues)
      waiting.delete(data.id)
    }
  }
  return new Promise(resolve => {
    const id = ++nextID
    waiting.set(id,resolve)
    worker.postMessage({id,code})
  })
}

// Ruff reports 1-based UTF-16 positions, including a possible virtual line at EOF.
function offset(doc, {row,column}) {
  if (row > doc.lines) return doc.length
  const line = doc.line(Math.max(1,row))
  return Math.min(line.to,line.from + Math.max(0,column-1))
}

export async function checkPython(view) {
  const doc = view.state.doc
  if (!doc.length) return []
  let issues
  try {issues = await inspect(doc.toString())} catch {stopChecker()}
  if (!issues) return [{from:0,to:0,severity:'info',message:'Chưa tải được bộ kiểm tra Python. Sửa mã để thử lại.'}]
  return issues.map(issue => {
    const from = offset(doc,issue.start_location)
    const severity = ['F601','F631','F632','F634'].includes(issue.code) ? 'warning' : 'error'
    return {from,to:Math.max(from,offset(doc,issue.end_location)),severity,
      message:'Dòng '+Math.min(doc.lines,issue.start_location.row)+' · '+hint(issue,doc.lineAt(from).text)}
  })
}
