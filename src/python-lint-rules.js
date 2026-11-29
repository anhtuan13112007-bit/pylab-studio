export const lintOptions = {
  'target-version': 'py312',
  lint: { select: ['F821', 'F823', 'F601', 'F631', 'F632', 'F634', 'F701', 'F702', 'F706'] }
}

const commonImports = new Map(Object.entries({
  np:'import numpy as np', pd:'import pandas as pd', sp:'import sympy as sp',
  plt:'import matplotlib.pyplot as plt', math:'import math', random:'import random',
  statistics:'import statistics', numpy:'import numpy', sympy:'import sympy',
  pandas:'import pandas', scipy:'import scipy', json:'import json', re:'import re'
}))
const builtinNames = 'print input range len int float str list dict set tuple sum round sorted enumerate zip open type bool abs max min'.split(' ')
const statementWords = 'import from return while for def class elif else except finally continue break yield raise assert async await'.split(' ')

// Suggest only an unambiguous single edit (including transposed letters).
function nearName(name, choices) {
  if (!name || name.length < 3 || choices.includes(name)) return
  function differsByOne(word) {
    let i = 0
    while (i < Math.min(name.length,word.length) && name[i] === word[i]) i++
    if (name.length === word.length + 1) return name.slice(i+1) === word.slice(i)
    if (word.length === name.length + 1) return word.slice(i+1) === name.slice(i)
    if (word.length !== name.length) return false
    return name.slice(i+1) === word.slice(i+1) ||
      (name[i] === word[i+1] && name[i+1] === word[i] && name.slice(i+2) === word.slice(i+2))
  }
  const matches = choices.filter(differsByOne)
  if (matches.length === 1) return matches[0]
}

export function hint({code,message,start_location}, line) {
  const name = message.match(/`([^`]+)`/)?.[1]
  switch (code) {
    case 'F821': {
      const next = line.slice(start_location.column - 1 + name.length).trimStart()
      const why = 'Tên “'+name+'” chưa được định nghĩa. '
      if (next.startsWith('.') && commonImports.has(name)) return why+'Nếu dùng thư viện này, thêm '+commonImports.get(name)+' ở đầu tệp.'
      const spelling = next.startsWith('(') && nearName(name, builtinNames)
      if (spelling) return why+'Có phải bạn muốn gọi '+spelling+'()?'
      return why+'Kiểm tra chính tả, gán giá trị hoặc import trước khi dùng.'
    }
    case 'F823': return 'Biến cục bộ “'+name+'” được dùng trước khi gán. Kiểm tra thứ tự các dòng trong hàm.'
    case 'F631': return 'assert đang kiểm tra một tuple luôn có giá trị đúng. Tách điều kiện và thông báo bằng dấu phẩy.'
    case 'F601': return 'Từ điển có khóa xuất hiện nhiều lần. Python giữ giá trị cuối cùng của khóa đó. Kiểm tra lại tên các khóa.'
    case 'F634': return 'Dấu phẩy tạo một tuple có phần tử nên điều kiện if luôn đúng. Nếu cần kết hợp hai điều kiện, hãy dùng and hoặc or.'
    case 'F632': return 'Để so sánh giá trị này, dùng == hoặc != thay cho is hoặc is not.'
    case 'F701': case 'F702': return 'Đặt '+name+' bên trong vòng lặp for hoặc while.'
    case 'F706': return 'Đặt return bên trong một hàm def, hoặc dùng print() để hiện kết quả ở đây.'
  }
  if (message.includes("Expected `:`, found `=`")) return 'Kiểm tra điều kiện. Dùng == để so sánh hai giá trị và kết thúc dòng bằng dấu hai chấm.'
  if (message.includes('Expected `:`')) return 'Thiếu dấu hai chấm (:). Kiểm tra đầu khối lệnh hoặc cặp khóa và giá trị.'
  if (/Expected `,`, found `[)\]}]`/.test(message)) return 'Kiểm tra cặp ngoặc ở đây. Dùng dấu đóng tương ứng với (, [ hoặc {.'
  if (message.includes('Expected `,`')) return 'Kiểm tra dấu phẩy giữa các đối số hoặc phần tử, và dấu đóng ngoặc ở cuối.'
  if (message === 'Expected a statement' && /^[)\]}]/.test(line.slice(start_location.column-1))) return 'Có dấu đóng ngoặc thừa. Kiểm tra lại dấu mở cùng loại.'
  if (message.includes('Simple statements must be separated')) {
    const keyword = nearName(line.trimStart().match(/^[a-zA-Z_]+/)?.[0], statementWords)
    return keyword ? 'Kiểm tra chính tả của từ khóa. Có phải bạn muốn viết '+keyword+'?' : 'Kiểm tra từ khóa và dấu phân cách. Mỗi câu lệnh có thể viết trên một dòng riêng.'
  }
  if (/expected an indented block/i.test(message)) return 'Thụt dòng đầu tiên trong khối lệnh, thường là 4 dấu cách.'
  if (/unexpected indentation|unindent/i.test(message)) return 'Kiểm tra khoảng trắng đầu dòng. Các lệnh cùng khối cần thụt bằng nhau.'
  if (/closing quote|unterminated string/i.test(message)) return 'Chuỗi chưa kết thúc. Thêm dấu nháy đóng cùng loại với dấu mở.'
  if (/unexpected EOF/i.test(message)) return 'Lệnh chưa hoàn chỉnh. Kiểm tra dấu ngoặc đóng hoặc phần còn thiếu ở cuối lệnh.'
  if (/expected an expression/i.test(message)) return 'Thiếu biểu thức. Kiểm tra giá trị sau dấu gán hoặc toán tử.'
  return 'Kiểm tra cú pháp tại vị trí này. '+message
}
