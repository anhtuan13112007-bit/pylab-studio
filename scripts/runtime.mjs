import { createHash } from 'node:crypto'
import { copyFile, mkdir, readFile, writeFile, unlink } from 'node:fs/promises'
import {fileURLToPath} from 'node:url'

const destination = new URL('../public/runtime/', import.meta.url)
const built = new URL('../docs/runtime/', import.meta.url)
const upstream = new URL('../node_modules/pyodide/', import.meta.url)
await mkdir(destination, { recursive: true })
for (const file of ['pyodide.js', 'pyodide.asm.js', 'pyodide.asm.wasm', 'pyodide-lock.json']) {
  await copyFile(new URL(file, upstream), new URL(file, destination))
}

// Compile with exactly the CPython which will read the bytecode in the browser.
const {loadPyodide} = await import('pyodide')
const python = await loadPyodide({packageCacheDir:fileURLToPath(destination)})
python.FS.writeFile('/tmp/stdlib-source.zip', await readFile(new URL('python_stdlib.zip', upstream)))
const stdlibScript = await readFile(new URL('./stdlib-bytecode.py', import.meta.url), 'utf8')
python.runPython(stdlibScript)
await writeFile(new URL('python_stdlib.zip', destination), python.FS.readFile('/tmp/stdlib-browser.zip'))

const lock = JSON.parse(await readFile(new URL('pyodide-lock.json', upstream), 'utf8'))
const bundled = new Set()
function include(name) {
  if (bundled.has(name)) return
  bundled.add(name)
  for (const dependency of lock.packages[name].depends) include(dependency)
}
for (const name of ['sympy', 'numpy', 'pandas', 'scipy', 'matplotlib', 'micropip']) include(name)

function matches(bytes, entry) {
  return createHash('sha256').update(bytes).digest('hex') === entry.sha256
}

async function cached(directory, entry) {
  try {
    const bytes = await readFile(new URL(entry.file_name, directory))
    return matches(bytes, entry) ? bytes : null
  } catch (error) {
    if (error.code === 'ENOENT') return null
    throw error
  }
}

async function prepareWheel(name) {
  const entry = lock.packages[name]
  if (await cached(destination, entry)) return
  let bytes = await cached(built, entry)
  if (!bytes) {
    const url = 'https://cdn.jsdelivr.net/pyodide/v' + lock.info.version + '/full/' + entry.file_name
    const response = await fetch(url, { signal: AbortSignal.timeout(120000) })
    if (!response.ok) throw new Error('Cannot download ' + entry.file_name + ': HTTP ' + response.status)
    bytes = Buffer.from(await response.arrayBuffer())
    if (!matches(bytes, entry)) throw new Error('SHA-256 mismatch for ' + entry.file_name)
  }
  await writeFile(new URL(entry.file_name, destination), bytes)
}
await Promise.all([...bundled].map(prepareWheel))
const imports = {}
for (const name of bundled) {
  for (const module of lock.packages[name].imports) imports[module] = name
}
await writeFile(new URL('bundled-imports.json', destination), JSON.stringify(imports) + '\n')

// Pyodide resolves package downloads relative to its local runtime. Keep that
// runtime available offline and route only the remaining pinned archives to the CDN.
const catalog = { imports: {}, remoteFiles: [], cdn: 'https://cdn.jsdelivr.net/pyodide/v' + lock.info.version + '/full/' }
for (const [name, entry] of Object.entries(lock.packages)) {
  if (name.endsWith('-tests')) continue
  for (const module of entry.imports) catalog.imports[module] = name
  if (!bundled.has(name)) catalog.remoteFiles.push(entry.file_name)
}
// CPython validates each .pyc against its source. Keep the original wheels
// (and their upstream integrity checks) available independently of this cache.
const compiler = (await readFile(new URL('./bytecode.py',import.meta.url),'utf8')).replaceAll('\r\n','\n')
const caches = []
for (const directory of [destination,built]) {
  try {
    const manifest = JSON.parse(await readFile(new URL('package-sources.json',directory),'utf8'))
    caches.push({directory,entries:manifest.bytecode || {}})
  } catch (error) { if (error.code !== 'ENOENT') throw error }
}
catalog.bytecode = {}
let cacheCompilerReady = false
for (const name of ['numpy','scipy','sympy']) {
  const wheel = lock.packages[name]
  const key = createHash('sha256').update(compiler + lock.info.version + wheel.sha256).digest('hex').slice(0,16)
  const filename = name + '-bytecode-' + key + '.zip'
  let bytes
  for (const {directory,entries} of caches) {
    if (entries[name]?.file_name === filename) bytes = await cached(directory,entries[name])
    if (bytes) break
  }
  if (!bytes) {
    if (!cacheCompilerReady) {
      await python.loadPackage(['numpy','scipy','sympy'],{checkIntegrity:true})
      python.runPython(compiler)
      cacheCompilerReady = true
    }
    python.FS.writeFile('/tmp/source.whl',await readFile(new URL(wheel.file_name,destination)))
    python.runPython("with open('/tmp/cache.zip','wb') as out: out.write(build_cache('/tmp/source.whl'))")
    bytes = python.FS.readFile('/tmp/cache.zip')
  }
  await writeFile(new URL(filename,destination),bytes)
  catalog.bytecode[name] = {file_name:filename,sha256:createHash('sha256').update(bytes).digest('hex')}
  const obsolete = caches.find(cache => cache.directory === destination)?.entries[name]?.file_name
  if (obsolete && obsolete !== filename && new RegExp('^' + name + '-bytecode-[a-f0-9]{16}\\.zip$').test(obsolete)) {
    await unlink(new URL(obsolete,destination)).catch(error => {if (error.code !== 'ENOENT') throw error})
  }
}
await writeFile(new URL('package-sources.json', destination), JSON.stringify(catalog) + '\n')
