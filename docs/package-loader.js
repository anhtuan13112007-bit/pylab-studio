// Only entries from the Pyodide release lock can be requested through the editor.
const runtimeIndex = 'https://runtime.invalid/'
const nativeFetch = self.fetch.bind(self)
function setupRuntimeAssets(port, online, readInput) {
  const waiting = new Map()
  port.onmessage = ({data}) => {
    if (data.type === 'stdin') {readInput(data.value);return}
    const pending = waiting.get(data.name)
    if (data.type !== 'asset' || !pending) return
    waiting.delete(data.name)
    if (data.error) pending.reject(Error(data.error))
    else pending.resolve(data.bytes)
  }
  self.fetch = async (input, options) => {
    const url = new URL(input instanceof Request ? input.url : input, runtimeIndex)
    if (url.origin === 'https://runtime.invalid') {
      const name = url.pathname.slice(1)
      if (!name || name.includes('/') || url.search || url.hash) throw Error('Tên tài nguyên không hợp lệ.')
      let pending = waiting.get(name)
      if (!pending) {
        let resolve, reject
        const promise = new Promise((yes,no) => {resolve=yes;reject=no})
        pending = {promise,resolve,reject}
        waiting.set(name,pending)
        port.postMessage({type:'asset',name})
      }
      const bytes = await pending.promise
      return new Response(bytes,{headers:{'Content-Type':name.endsWith('.wasm') ? 'application/wasm' : 'application/octet-stream'}})
    }
    if (!online || !['https://pypi.org','https://files.pythonhosted.org'].includes(url.origin)) {
      throw Error('Kết nối này nằm ngoài quyền của bài chạy.')
    }
    return nativeFetch(input, {...options, credentials:'omit', referrerPolicy:'no-referrer'})
  }
}
const installedCaches = new Set()
async function loadCatalogPackages(runtime, names, bytecode) {
  const install = runtime.loadPackage(names,{checkIntegrity:true,messageCallback:()=>{},errorCallback:()=>{}})
  const caches = names.filter(name => bytecode?.[name] && !installedCaches.has(name))
  await Promise.all([install,...caches.map(async name => {
    try {
      const response = await self.fetch(runtimeIndex + bytecode[name].file_name)
      const archive = await response.arrayBuffer()
      await install
      if (!Object.hasOwn(runtime.loadedPackages,name)) return
      runtime.unpackArchive(archive,'zip',{extractDir:runtime.runPython("import sysconfig; sysconfig.get_path('purelib')")})
      installedCaches.add(name)
    } catch { /* Source wheels can run on their own. */ }
  })])
  if (names.some(name => !Object.hasOwn(runtime.loadedPackages,name))) throw Error('Gói chưa có trong bản cục bộ hoặc chưa được phép tải.')
}
// Cache the compiled application scripts in this worker. Each execution still
// supplies a fresh globals dictionary and checks the current workspace.
function compileAsyncScript(runtime, source) {
  const scope = runtime.toPy({source})
  try {
    return runtime.runPython("import ast\ncompile(source, '<AT Python>', 'exec', flags=ast.PyCF_ALLOW_TOP_LEVEL_AWAIT, dont_inherit=True)", {globals:scope})
  } finally {scope.destroy()}
}
let compiledInstaller
async function loadWorkspacePackages(runtime, data, post) {
  const issues = Object.create(null)
  const scope = runtime.toPy({
    entry:data.name, declarations:data.requirements, catalog_json:JSON.stringify(data.imports),
    show_progress:name => post({type:'packages',name}),
    remember_error:(name,message) => {issues[name]=message},
    load_catalog:names => loadCatalogPackages(runtime,typeof names === 'string' ? [names] : names.toJs(),data.bytecode)
  })
  try {
    compiledInstaller ??= compileAsyncScript(runtime, data.scanner + '\n' + data.installer)
    scope.set('_at_installer', compiledInstaller)
    await runtime.runPythonAsync('await eval(_at_installer)', {globals:scope})
  } finally {scope.destroy()}
  return issues
}
