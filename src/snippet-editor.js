import {EditorSelection, Transaction} from '@codemirror/state'
import {isolateHistory} from '@codemirror/commands'
import {ensureSyntaxTree} from '@codemirror/language'
import {snippetKey} from './snippet-store.js'

export function aliasAt(state, pos) {
  const line = state.doc.lineAt(pos)
  const left = line.text.slice(0,pos-line.from)
  const match = /^([ \t]*)(\/[\p{L}\p{M}\p{N}_-]*)$/u.exec(left)
  if (!match || line.text.slice(pos-line.from).trim() || state.selection.ranges.length !== 1 || !state.selection.main.empty) return null
  const from = line.from + match[1].length
  const tree = ensureSyntaxTree(state,pos,30)
  if (!tree) return null
  for (let node = tree.resolveInner(from+1,-1); node; node = node.parent) {
    if (/String|Comment/.test(node.name)) return null
  }
  return {from,to:pos,key:snippetKey(match[2])}
}

export function insertCode(view, code, from = view.state.selection.main.from, to = view.state.selection.main.to) {
  const line = view.state.doc.lineAt(from)
  const indent = line.text.slice(0,from-line.from).match(/^[ \t]*/)[0]
  const text = code.replace(/\r\n?/g,'\n').replace(/\n(?=[^\n])/g,'\n'+indent)
  view.dispatch({
    changes:{from,to,insert:text}, selection:EditorSelection.cursor(from+text.length),
    annotations:[Transaction.userEvent.of('input.complete'),isolateHistory.of('full')],scrollIntoView:true
  })
}

export function expandAlias(view, store) {
  const alias = aliasAt(view.state,view.state.selection.main.head)
  const entry = alias && store.byName.get(alias.key)
  if (!entry) return false
  insertCode(view,entry.code,alias.from,alias.to)
  return true
}

export function snippetCompletions(store, context) {
  const alias = aliasAt(context.state,context.pos)
  if (!alias) return null
  const matches = store.entries.filter(entry => entry.key.startsWith(alias.key))
  if (alias.key === '/') matches.sort((a,b) => Number(!!b.favorite) - Number(!!a.favorite))
  const options = matches.map(entry => ({
    label:entry.name,detail:entry.favorite ? '★' : undefined,type:'snippet',apply:(view,_item,from,to) => insertCode(view,entry.code,from,to)
  }))
  return options.length ? {from:alias.from,to:alias.to,options,filter:false} : null
}
