import { basicSetup } from 'codemirror'
import { Decoration, EditorView, keymap } from '@codemirror/view'
import { EditorState } from '@codemirror/state'
import { indentWithTab } from '@codemirror/commands'
import { python } from '@codemirror/lang-python'
import { indentUnit, HighlightStyle, LanguageSupport, syntaxHighlighting } from '@codemirror/language'
import { styleTags, tags as t } from '@lezer/highlight'
import { lintGutter, linter } from '@codemirror/lint'
import { checkPython } from './python-diagnostics.js'
import {aliasAt, expandAlias, insertCode, snippetCompletions} from './snippet-editor.js'

const basePython = python()
export const pythonSupport = new LanguageSupport(basePython.language.configure({props: [styleTags({
  'ImportStatement/VariableName': t.namespace,
  'MemberExpression/VariableName': t.special(t.variableName),
  'Decorator/VariableName Decorator/PropertyName': t.meta,
  'TypeDef': t.punctuation,
  'TypeDefinition KeywordPattern ParamList FormatSelfDoc': t.operator,
  'TypeDef/VariableName': t.typeName,
  'TypeDefinition/type': t.definitionKeyword,
  'TypeDefinition/VariableName TypeParam/VariableName': t.typeName,
  '":"': t.separator
})]}), basePython.support)

export const colors = HighlightStyle.define([
  {tag:[t.keyword,t.controlKeyword],color:'var(--tok-keyword)'},
  {tag:[t.string,t.special(t.string)],color:'var(--tok-string)'},
  {tag:[t.number,t.bool,t.null],color:'var(--tok-number)'},
  {tag:t.variableName,color:'var(--tok-variable)'},
  {tag:[t.namespace,t.typeName,t.className,t.special(t.variableName)],color:'var(--tok-module)'},
  {tag:t.propertyName,color:'var(--tok-property)'},
  {tag:t.operator,color:'var(--tok-operator)'},
  {tag:t.punctuation,color:'var(--tok-punctuation)'},
  {tag:[t.escape,t.modifier,t.meta],color:'var(--tok-property)'},
  {tag:[t.function(t.variableName),t.function(t.propertyName),t.standard(t.variableName)],color:'var(--tok-function)'},
  {tag:t.comment,color:'var(--tok-comment)',fontStyle:'italic'}
])

const bundled = new Set(['numpy','scipy','sympy','pandas','matplotlib','mpmath'])
export function suggestedPackages(files) {
  const local = new Set(files.map(file => file.name.slice(0,-3)))
  const names = new Set()
  for (const {code} of files) {
    // This short scan is just a background download hint. The runner still
    // resolves the full workspace with Python's AST when the user presses Run.
    const tree = pythonSupport.language.parser.parse(code.slice(0,8192))
    for (const statement of tree.topNode.getChildren('ImportStatement')) {
      const from = statement.firstChild?.name === 'from'
      for (let token = statement.firstChild?.nextSibling; token; token = token.nextSibling) {
        if (token.name === 'VariableName' && (from || ['import',','].includes(token.prevSibling?.name))) {
          const name = code.slice(token.from,token.to)
          if (bundled.has(name) && !local.has(name)) names.add(name)
        }
        if (from) break
      }
    }
  }
  return [...names].sort()
}

// CodeMirror draws the selection background behind the syntax-colored text.
const selectedText = Decoration.mark({class: 'cm-selectedText'})
const selectionTextColors = EditorView.decorations.compute(['selection'], state =>
  Decoration.set(state.selection.ranges.filter(range => !range.empty)
    .map(range => selectedText.range(range.from, range.to)))
)

export function createEditor(parent, doc, onChange, onCursor, run, snippets) {
  const extensions = [
    keymap.of([{key:'Tab',run:view => expandAlias(view,snippets)}]),
    pythonSupport.language.data.of({autocomplete:context => snippetCompletions(snippets,context)}),
    keymap.of(['Mod-b','Mod-Enter'].map(key=>({key,run:()=>{run();return true}}))),
    basicSetup, pythonSupport, syntaxHighlighting(colors), selectionTextColors, keymap.of([indentWithTab]), indentUnit.of('    '),
    linter(checkPython, {delay:550, autoPanel:true}), lintGutter(),
    EditorState.phrases.of({'Diagnostics':'Lỗi và gợi ý', 'No diagnostics':'Chưa phát hiện lỗi', 'close':'Đóng'}),
    EditorState.tabSize.of(4),
    EditorView.contentAttributes.of({'aria-label':'Mã nguồn Python', spellcheck:'false', autocapitalize:'off'}),
    EditorView.updateListener.of(update => {
      if (update.docChanged) onChange(update.state.doc.toString())
      if (update.selectionSet || update.docChanged) {
        const pos = update.state.selection.main.head
        const line = update.state.doc.lineAt(pos)
        onCursor(line.number, pos-line.from+1)
      }
    })
  ]
  const state = text => EditorState.create({doc:text,extensions})
  const view = new EditorView({state:state(doc),parent})
  return {
    open(text) { view.setState(state(text)); onCursor(1,1) },
    selection() {const {from,to} = view.state.selection.main; return view.state.sliceDoc(from,to)},
    insertSnippet(code) {
      const range = aliasAt(view.state,view.state.selection.main.head) ?? view.state.selection.main
      insertCode(view,code,range.from,range.to)
      view.focus()
    },
    focus() { view.focus() },
    measure() { view.requestMeasure() }
  }
}
