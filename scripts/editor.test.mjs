import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { initSync, PositionEncoding, Workspace } from '@astral-sh/ruff-wasm-web'
import { highlightTree } from '@lezer/highlight'
import { colors, pythonSupport, suggestedPackages } from '../src/editor.js'
import { starter, examples } from '../src/examples.js'
import { hint, lintOptions } from '../src/python-lint-rules.js'
import { EditorState } from '@codemirror/state'
import { aliasAt, snippetCompletions } from '../src/snippet-editor.js'
import { compareSnippets, snippetGroup, snippetKey, snippetName } from '../src/snippet-store.js'
import { readWorkspace, writeWorkspace, moveFile, filesIn } from '../src/storage.js'

initSync({ module: readFileSync(new URL('../node_modules/@astral-sh/ruff-wasm-web/ruff_wasm_bg.wasm', import.meta.url)) })
const checker = new Workspace(lintOptions, PositionEncoding.Utf16)

test('Tên gọi tắt hỗ trợ tiếng Việt, chuẩn hóa dấu và giữ phép chia hoặc chuỗi Python', () => {
  assert.equal(snippetName('  biến-A '),'/biến-A')
  assert.equal(snippetKey('/BIẾN-a'.normalize('NFD')),'/BIẾN-a')
  for (const name of ['/','/hai từ','//abc','x/y']) assert.equal(snippetName(name),null)
  function alias(text,pos=text.length) {
    const state = EditorState.create({doc:text,selection:{anchor:pos},extensions:[pythonSupport]})
    return aliasAt(state,pos)
  }
  assert.deepEqual(alias('    /BIẾN-a'),{from:4,to:11,key:'/BIẾN-a'})
  assert.equal(alias('x /bien-a'),null)
  assert.equal(alias('# /bien-a'),null)
  assert.equal(alias('"""\n/bien-a\n"""',11),null)
})

test('Nhóm A–Z, phân biệt kiểu chữ và ưu tiên lệnh có sao khi chỉ gõ /', () => {
  const entries = ['/2-so','/anh','/Đếm','/Anh','/Áo','/Z','/_x','/B']
    .map(name => ({name,key:name,favorite:['/Z','/Đếm'].includes(name)})).sort(compareSnippets)
  assert.deepEqual(entries.map(e => snippetGroup(e.name)),['A','A','A','B','D','Z','#','#'])
  const suggest = doc => snippetCompletions({entries},{
    state:EditorState.create({doc,selection:{anchor:doc.length},extensions:[pythonSupport]}),pos:doc.length
  })?.options.map(o => o.label)
  assert.deepEqual(suggest('/').slice(0,2),['/Đếm','/Z'])
  assert.deepEqual(suggest('/A'),['/Anh'])
  assert.deepEqual(suggest('/a'),['/anh'])
  assert.equal(suggest('10 /'),undefined)
})

test('Chuẩn bị đúng gói đi kèm từ dòng import, kể cả nhiều tên và tệp cục bộ', () => {
  const code = [
    'import numpy as np, scipy.linalg as la', 'from sympy import symbols',
    'from .matplotlib import figure', 'from mylib import pandas',
    's = """', 'import mpmath', '"""', '# import pandas'
  ].join('\n')
  assert.deepEqual(suggestedPackages([{name:'bai.py',code},{name:'sympy.py',code:''}]),['numpy','scipy'])
})

const syntaxSample = [
  'import sympy as sp',
  'x = sp.symbols("x")',
  '@staticmethod',
  'async def show(a: int, /, *args, **kwargs) -> str:',
  '    return f"{a=!r:10}\\n"',
  'type Pair[T] = tuple[T, T]',
  'class Point: pass',
  'def match_point(obj):',
  '    match obj:',
  '        case Point(x=1): return {"x": [1, ...]}',
  '        case _: return None',
  'p = (2 ** 3); print(p != 0)  # Python 3.12'
].join('\n')

for (const {name, code} of [starter, ...examples, {name:'Các vai trò cú pháp Python 3.12', code:syntaxSample}]) {
  test(name + ' có màu cho mọi ký tự ngoài khoảng trắng và không bị báo lỗi', () => {
    assert.deepEqual(checker.check(code), [])
    const styled = Array(code.length).fill(false)
    highlightTree(pythonSupport.language.parser.parse(code), colors, (from,to) => styled.fill(true,from,to))
    for (let i = 0; i < code.length; i++) {
      if (code[i].trim()) assert.ok(styled[i], 'Thiếu màu ở ' + JSON.stringify(code.slice(i,i+15)))
    }
  })
}

const cases = [
  ['d = {"diem": 7, "diem": 9}', /khóa xuất hiện nhiều lần/],
  ['if (False, False):\n    pass', /điều kiện if luôn đúng/],
  ['np.array([1])', /import numpy as np/],
  ['sp.symbols("x")', /import sympy as sp/],
  ['pd.Series([1])', /import pandas as pd/],
  ['math.sqrt(9)', /import math/],
  ['pritn("ok")', /print\(\)/],
  ['improt math', /từ khóa.*import/],
  ['def f():\n    retrun 1', /từ khóa.*return/],
  ['print("🐍", chua_gan)', /chua_gan.*chưa được định nghĩa/],
  ['x=1\ndef f():\n    print(x)\n    x=2', /trước khi gán/],
  ['if True\n    pass', /hai chấm/],
  ['if True:\npass', /Thụt dòng/],
  ['if x=1:\n    pass', /==/],
  ['x=[1 2]', /dấu phẩy/],
  ['x=[1,2)', /cặp ngoặc/],
  ['print(1))', /ngoặc thừa/],
  ['print(1', /ngoặc đóng/],
  ['print("x)', /dấu nháy/],
  ['x =', /Thiếu biểu thức/]
]
for (const [source, expected] of cases) {
  test('Gợi ý cho ' + JSON.stringify(source), () => {
    const lines = source.split('\n')
    const messages = checker.check(source).map(issue => hint(issue, lines[issue.start_location.row-1] || ''))
    assert.match(messages.join('\n'), expected)
  })
}

test('Tôn trọng tên do người học định nghĩa và import cục bộ', () => {
  assert.deepEqual(checker.check('from bai_tap import tinh\npritn = tinh\nprint(pritn(1))'), [])
})

test('Giữ bài cũ, thứ tự, thư mục và tệp đang mở sau khi lưu lại', t => {
  const files = ['a','b','c'].map(id => ({id,name:id+'.py',code:'print(42)',stdin:'7'}))
  const memory = new Map([['pylab.workspace.v1', JSON.stringify({version:1,active:'b',files})]])
  const original = Object.getOwnPropertyDescriptor(globalThis,'localStorage')
  Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{
    getItem:key => memory.get(key), setItem:(key,value) => memory.set(key,value)
  }})
  t.after(() => {
    if (original) Object.defineProperty(globalThis,'localStorage',original)
    else delete globalThis.localStorage
  })
  const ws = readWorkspace()
  assert.deepEqual(ws.folders, [])
  const [a,b,c] = ws.files
  ws.folders.push({id:'math',name:'Toán'})
  moveFile(ws,b,'math')
  moveFile(ws,c,'math',b)
  assert.deepEqual(filesIn(ws,'math'),[c,b])
  moveFile(ws,b,null,a)
  assert.deepEqual(filesIn(ws,null),[b,a])
  c.name = a.name
  assert.throws(() => moveFile(ws,c,null),/cùng tên/)
  assert.equal(c.folderId,'math')
  assert.equal(writeWorkspace(ws),true)
  assert.deepEqual(readWorkspace(),ws)
  assert.equal(ws.active,b.id)
})
