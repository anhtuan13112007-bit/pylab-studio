import init, { PositionEncoding, Workspace } from '@astral-sh/ruff-wasm-web'
import wasmUrl from '@astral-sh/ruff-wasm-web/ruff_wasm_bg.wasm?url'

const ready = init({module_or_path:wasmUrl}).then(() => new Workspace({
  'target-version':'py312',
  lint:{select:['F821','F823','F631','F632','F701','F702','F706']}
}, PositionEncoding.Utf16))

self.onmessage = async ({data:{id, code}}) => {
  try {
    const workspace = await ready
    self.postMessage({id, issues:workspace.check(code)})
  } catch {
    self.postMessage({id, failed:true})
  }
}
