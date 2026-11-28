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

function hint({code,message}) {
  const name = message.match(/`([^`]+)`/)?.[1]
  switch (code) {
    case 'F821': return 'Tên “'+name+'” chưa được định nghĩa. Kiểm tra chính tả, gán giá trị hoặc import trước khi dùng.'
    case 'F823': return 'Biến cục bộ “'+name+'” được dùng trước khi gán. Kiểm tra thứ tự các dòng trong hàm.'
    case 'F631': return 'assert đang kiểm tra một tuple luôn có giá trị đúng. Tách điều kiện và thông báo bằng dấu phẩy.'
    case 'F632': return 'Để so sánh giá trị này, dùng == hoặc != thay cho is hoặc is not.'
    case 'F701': case 'F702': return 'Đặt '+name+' bên trong vòng lặp for hoặc while.'
    case 'F706': return 'Đặt return bên trong một hàm def, hoặc dùng print() để hiện kết quả ở đây.'
  }
  if (message.includes("Expected `:`, found `=`")) return 'Kiểm tra điều kiện. Dùng == để so sánh hai giá trị và kết thúc dòng bằng dấu hai chấm.'
  if (message.includes('Expected `:`')) return 'Thiếu dấu hai chấm (:) sau phần mở đầu khối lệnh.'
  if (/expected an indented block/i.test(message)) return 'Thụt dòng đầu tiên trong khối lệnh, thường là 4 dấu cách.'
  if (/unexpected indentation|unindent/i.test(message)) return 'Kiểm tra khoảng trắng đầu dòng. Các lệnh cùng khối cần thụt bằng nhau.'
  if (/closing quote|unterminated string/i.test(message)) return 'Chuỗi chưa kết thúc. Thêm dấu nháy đóng cùng loại với dấu mở.'
  if (/unexpected EOF/i.test(message)) return 'Lệnh chưa hoàn chỉnh. Kiểm tra dấu ngoặc đóng hoặc phần còn thiếu ở cuối lệnh.'
  if (/expected an expression/i.test(message)) return 'Thiếu biểu thức. Kiểm tra giá trị sau dấu gán hoặc toán tử.'
  return 'Kiểm tra cú pháp tại vị trí này. '+message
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
    const severity = ['F631','F632'].includes(issue.code) ? 'warning' : 'error'
    return {from,to:Math.max(from,offset(doc,issue.end_location)),severity,
      message:'Dòng '+Math.min(doc.lines,issue.start_location.row)+' · '+hint(issue)}
  })
}
