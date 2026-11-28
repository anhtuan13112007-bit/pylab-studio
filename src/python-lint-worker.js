import init, { PositionEncoding, Workspace } from '@astral-sh/ruff-wasm-web'
import wasmUrl from '@astral-sh/ruff-wasm-web/ruff_wasm_bg.wasm?url'
import { lintOptions } from './python-lint-rules.js'

const ready = init({module_or_path:wasmUrl}).then(() => new Workspace(lintOptions, PositionEncoding.Utf16))

self.onmessage = async ({data:{id, code}}) => {
  try {
    const workspace = await ready
    self.postMessage({id, issues:workspace.check(code)})
  } catch {
    self.postMessage({id, failed:true})
  }
}
