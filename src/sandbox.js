// The editor supplies only named public runtime assets and the files selected for this run.
const core = ['pyodide.asm.wasm', 'python_stdlib.zip', 'pyodide-lock.json']
const local = path => new URL(path, document.baseURI)
const cdn = 'https://cdn.jsdelivr.net/pyodide/v0.27.7/full/'
let setup

async function readAsset(path) {
  const response = await fetch(local(path), {credentials:'omit', redirect:'error', referrerPolicy:'no-referrer'})
  if (!response.ok) throw Error('Không đọc được thành phần AT Python: ' + path)
  return response.text()
}
async function loadSetup() {
  const [scripts, catalog, lockText, scanner, installer] = await Promise.all([
    Promise.all(['runtime/pyodide.js','runtime/pyodide.asm.js','package-loader.js?protocol=4','runner.js?protocol=5'].map(readAsset)),
    readAsset('runtime/package-sources.json').then(JSON.parse),
    readAsset('runtime/pyodide-lock.json'),
    readAsset('workspace-imports.py'), readAsset('install-packages.py?protocol=3')
  ])
  const {packages} = JSON.parse(lockText)
  const assets = new Map(core.map(name => [name, {url:local('runtime/' + name)}]))
  const remote = new Set(catalog.remoteFiles)
  const bytecode = catalog.bytecode || {}
  for (const [name, entry] of [...Object.entries(packages), ...Object.entries(bytecode)]) {
    if (name.endsWith('-tests')) continue
    const file = entry.file_name
    const online = remote.has(file)
    const digest = entry.sha256.match(/../g).map(pair => parseInt(pair,16))
    assets.set(file, {url:new URL(file, online ? cdn : local('runtime/')), online,
                       integrity:'sha256-' + btoa(String.fromCharCode(...digest))})
  }
  return {source:scripts.join('\n;\n'), assets, imports:catalog.imports, bytecode, packages, lockText, scanner, installer}
}
let session
const idleTimeout = 10 * 60 * 1000
export function discardPythonSession() {
  session?.close()
  session = null
}

function createSession(key, online) {
  const frame = document.createElement('iframe')
  frame.hidden = true
  frame.setAttribute('sandbox','allow-scripts')
  frame.referrerPolicy = 'no-referrer'
  frame.src = local('sandbox.html')
  const {port1, port2} = new MessageChannel()
  const errors = new MessageChannel()
  const current = {
    key, control:port1, idleTimer:0, onError:null,
    close() {
      clearTimeout(current.idleTimer)
      frame.onload = frame.onerror = null
      port1.close();port2.close();errors.port1.close();errors.port2.close();frame.remove()
    }
  }
  function fail(message) {
    if (session !== current) return
    if (current.onError) current.onError(message)
    else discardPythonSession()
  }
  errors.port1.onmessage = () => fail('Không khởi động được Python trong vùng cách ly.')
  if (!setup) setup = loadSetup().catch(error => {setup=null;throw error})
  frame.onload = async () => {
    try {
      const {source} = await setup
      if (session === current) frame.contentWindow.postMessage({source,job:{online}}, '*', [port2,errors.port2])
    } catch (error) {fail(error.message)}
  }
  frame.onerror = () => fail('Không mở được vùng chạy Python.')
  document.body.append(frame)
  return current
}

export function startSandbox(key, job, onMessage, onError) {
  const warm = session?.key === key
  if (!warm) {
    discardPythonSession()
    session = createSession(key, job.online)
  }
  const current = session
  clearTimeout(current.idleTimer)
  current.onError = onError
  const {port1, port2} = new MessageChannel()
  const abort = new AbortController()
  let budget = 300000, runningSince = null, executionTimer
  function resume() {
    if (runningSince !== null) return
    runningSince = performance.now()
    executionTimer = setTimeout(() => onError('Đã dừng sau 5 phút chạy. Hãy chia bài thành các phần nhỏ hơn.'),budget)
  }
  function pause() {
    if (runningSince === null) return
    budget -= performance.now() - runningSince
    clearTimeout(executionTimer)
    runningSince = null
  }
  const timer = setTimeout(() => onError('Hết thời gian khởi động bộ chạy.'), 90000)
  let sent = 0
  const served = new Set()
  const pending = new Map()
  async function download(asset) {
    const response = await fetch(asset.url, {integrity:asset.integrity || '', signal:abort.signal,
      credentials:'omit', redirect:'error', referrerPolicy:'no-referrer'})
    if (!response.ok) throw Error('Không tải được gói đã chọn.')
    return response.arrayBuffer()
  }
  function prefetch(name, asset) {
    if (asset && !asset.online && !pending.has(name))
      pending.set(name,download(asset).catch(() => null))
  }
  // Overlap the two mandatory binaries with frame, catalog and worker startup.
  if (!warm) for (const name of ['pyodide.asm.wasm','python_stdlib.zip']) {
    prefetch(name,{url:local('runtime/'+name)})
  }
  async function start() {
    const {assets, imports, bytecode, packages, lockText, scanner, installer} = await setup
    if (abort.signal.aborted) return
    function preloadPackage(name) {
      const pkg = packages[name]
      if (!pkg || pending.has(pkg.file_name) || assets.get(pkg.file_name)?.online) return
      prefetch(pkg.file_name,assets.get(pkg.file_name))
      const cache = bytecode[name]?.file_name
      if (cache) prefetch(cache,assets.get(cache))
      for (const dep of pkg.depends) preloadPackage(dep)
    }
    if (!warm) for (const name of job.packages ?? []) preloadPackage(name)
    port1.onmessage = async ({data}) => {
      if (!data || abort.signal.aborted) return
      if (data.type !== 'asset') {
        if (data.type === 'running') {clearTimeout(timer);resume()}
        if (data.type === 'stdin' && job.interactive) pause()
        onMessage(data)
        return
      }
      const asset = assets.get(data.name)
      try {
        if (!asset || (asset.online && !job.online) || served.has(data.name) || served.size >= 128) {
          throw Error('Tài nguyên chưa được cho phép. Kiểm tra mục Gói và tệp.')
        }
        served.add(data.name)
        const bytes = data.name === 'pyodide-lock.json' ? new TextEncoder().encode(lockText).buffer
          : (await pending.get(data.name)) ?? await download(asset)
        pending.delete(data.name)
        sent += bytes.byteLength
        if (sent > 256 * 1024 * 1024) throw Error('Gói vượt dung lượng cho phép cho một lần chạy.')
        port1.postMessage({type:'asset',name:data.name,bytes},[bytes])
      } catch (error) {
        if (!abort.signal.aborted) port1.postMessage({type:'asset',name:data.name,error:error.message})
      }
    }
    current.control.postMessage({...job, imports, bytecode, scanner, installer}, [port2])
  }
  start().catch(error => {if (!abort.signal.aborted) onError(error.message)})
  function finishRun() {
    clearTimeout(timer);clearTimeout(executionTimer);abort.abort();pending.clear();port1.close();port2.close()
    current.onError = null
  }
  return {
    warm,
    answer(value) {resume();port1.postMessage({type:'stdin',value})},
    release() {
      finishRun()
      if (session === current) current.idleTimer = setTimeout(discardPythonSession, idleTimeout)
    },
    terminate() {
      finishRun()
      if (session === current) discardPythonSession()
    }
  }
}
