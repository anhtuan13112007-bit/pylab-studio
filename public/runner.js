// The editor owns the worker lifetime. Only runs of the same file with the
// same permissions share this interpreter. Each run receives a private port.
let runtime, sendPlot, installedRequirements, compiledDriver, lastProgram
self.onmessage = ({data:session, ports:[control]}) => {
  self.onmessage = null
  // Tabs opened before the session protocol was introduced send a single job here.
  if (Array.isArray(session.files)) {
    runJob(session,control).finally(() => control.close())
    return
  }
  let busy = false
  control.onmessage = async ({data, ports:[port]}) => {
    if (!port) return
    if (busy || data.online !== session.online) {
      port.postMessage({type:'failure',message:'Phiên Python đã thay đổi. Hãy chạy lại.'})
      port.close()
      return
    }
    busy = true
    try {await runJob(data,port)}
    finally {busy=false;sendPlot=null;port.close()}
  }
}

async function runJob(data, port) {
  const post = message => port.postMessage(message)
  let inputReply
  setupRuntimeAssets(port, data.online, value => inputReply?.(value))
  let scope, stream = '', buffer = '', written = 0, truncated = false, lastSent = 0
  const start = performance.now()
  function flush() {
    if (buffer) post({type:'text',stream,text:buffer})
    buffer = ''; lastSent = performance.now()
  }
  function append(kind, text) {
    if (truncated || !text) return
    if (stream !== kind) flush()
    stream = kind
    const room = 65536-written
    buffer += text.slice(0,room); written += Math.min(room,text.length)
    if (text.length > room) { buffer += '\n[… Đã giới hạn kết quả ở 65.536 ký tự …]\n'; truncated = true }
    if (buffer.length >= 2048 || performance.now()-lastSent > 45 || truncated) flush()
  }
  try {
    if (!runtime) {
      runtime = await loadPyodide({indexURL:runtimeIndex, packages:data.prepareOnly ? data.packages : [],
        env:{MPLBACKEND:'module://_pylab_matplotlib_backend'}})
      const sitePackages = runtime.runPython("import sysconfig; sysconfig.get_path('purelib')")
      runtime.FS.writeFile(sitePackages + '/_pylab_matplotlib_backend.py', data.plotBackend, {encoding:'utf8'})
      runtime.registerJsModule('_pylab_display', {send_png:(...args) => sendPlot?.(...args)})
    }
    if (data.prepareOnly) {
      if (data.packages.length) await loadCatalogPackages(runtime,data.packages,data.bytecode)
      post({type:'ready'})
      return
    }
    sendPlot = (id, number, title, bytes) => {
      flush()
      const png = new Blob([bytes.toJs()], {type:'image/png'})
      post({type:'plot', id, number, title, png})
    }
    for (const [setter, kind] of [['setStdout','out'],['setStderr','err']]) {
      const decoder = new TextDecoder()
      runtime[setter]({write(bytes){append(kind,decoder.decode(bytes,{stream:true}));return bytes.length}})
    }
    const folder = '/home/pyodide'
    const fs = runtime.FS
    fs.chdir('/')
    for (const path of [folder,'/tmp']) fs.mount(fs.filesystems.MEMFS,{},path)
    fs.chdir(folder)
    for (const file of data.files) {
      if (file.name.endsWith('.py') && !/[\\/]/.test(file.name)) {
        runtime.FS.writeFile(folder + '/' + file.name, file.code, {encoding:'utf8'})
      }
    }
    const requirements = data.requirements
    if (installedRequirements === requirements) data.requirements = ''
    // A source file with no import keyword cannot contain an AST import.
    // Avoid parsing long calculation-only scripts twice on their first run.
    const needsPackages = data.requirements || /\bimport\b/.test(data.code)
    const issues = needsPackages ? await loadWorkspacePackages(runtime, data, post) : {}
    installedRequirements = requirements
    scope = runtime.toPy({})
    scope.set('_package_issues', JSON.stringify(issues))
    scope.set('_known_imports', JSON.stringify(Object.keys(data.imports)))
    scope.set('_echo', text => append('input', text))
    scope.set('_next_input', () => {
      flush()
      return new Promise(resolve => {
        inputReply = value => {inputReply=null;resolve(value === null ? '' : value+'\n')}
        post({type:'stdin'})
      })
    })
    scope.set('_interactive',Boolean(data.interactive))
    scope.set('_source',data.code)
    scope.set('_filename',data.name)
    scope.set('_stdin',data.stdin)
    const reuseProgram = lastProgram?.name === data.name && lastProgram.source === data.code
    scope.set('_compiled', reuseProgram ? lastProgram.code : null)
    post({type:'running'})
    const execTime = performance.now()
    compiledDriver ??= compileAsyncScript(runtime, `
import ast, asyncio, inspect, io, json, sys, traceback, linecache, os
_loop = asyncio.get_event_loop()
_initial_tasks = asyncio.all_tasks(_loop)
_streams = sys.stdin, sys.stdout, sys.stderr
_path, _argv = sys.path[:], sys.argv[:]
class _TerminalInput(io.StringIO):
    def readline(self, *args):
        line = super().readline(*args)
        if line:
            sys.stdout.flush()
            _echo(line if line.endswith(chr(10)) else line + chr(10))
        return line

if _interactive:
    from pyodide.ffi import can_run_sync, run_sync
    class _LiveInput(io.TextIOBase):
        def readable(self):
            return True

        def isatty(self):
            return True

        _remaining = ""
        _ended = False

        def readline(self, size=-1):
            if size == 0 or self._ended:
                return ""
            if self._remaining:
                line = self._remaining
            else:
                line = self._line_from_terminal()
            if size < 0:
                self._remaining = ""
                return line
            self._remaining = line[size:]
            return line[:size]

        def read(self, size=-1):
            chunks = []
            while size != 0:
                line = self.readline(size)
                if not line:
                    break
                chunks.append(line)
                if size > 0:
                    size -= len(line)
            return "".join(chunks)

        def _line_from_terminal(self):
            if not can_run_sync():
                raise RuntimeError("Trình duyệt chưa hỗ trợ nhập trực tiếp trong vùng cách ly. Hãy chọn Đầu vào → Dùng các dòng nhập sẵn.")
            line = run_sync(_next_input())
            if line:
                _echo(line)
            else:
                self._ended = True
            return line

    sys.stdin = _LiveInput()
else:
    sys.stdin = _TerminalInput(_stdin)
sys.argv = [_filename]
os.chdir('/home/pyodide')
sys.path.insert(0, os.getcwd())
linecache.cache[_filename] = (len(_source), None, _source.splitlines(True), _filename)
_ok = True
try:
    if _compiled is None:
        _compiled = compile(_source, _filename, 'exec', flags=ast.PyCF_ALLOW_TOP_LEVEL_AWAIT)
    _result = eval(_compiled, {'__name__':'__main__', '__file__':_filename})
    if inspect.isawaitable(_result):
        await _result
except SystemExit as _exc:
    _ok = _exc.code is None or _exc.code == 0
    if not _ok:
        print(f"SystemExit: {_exc.code}", file=sys.stderr)
except BaseException as _exc:
    _ok = False
    traceback.print_exception(type(_exc), _exc, _exc.__traceback__.tb_next)
    if isinstance(_exc, ModuleNotFoundError):
        import difflib
        _module = (_exc.name or "").partition(".")[0]
        _reason = json.loads(_package_issues).get(_module)
        if _reason:
            print(_reason, file=sys.stderr)
        _known = sys.stdlib_module_names.union(json.loads(_known_imports))
        if _module and _module not in _known:
            _similar = difflib.get_close_matches(_module, sorted(_known), n=1, cutoff=0.8)
            if _similar:
                print(f"Kiểm tra tên thư viện. Có phải bạn muốn import {_similar[0]}?", file=sys.stderr)
        print("Mở Gói và tệp để chọn tên gói trên PyPI hoặc xuất notebook chạy bằng CPython.", file=sys.stderr)
    elif isinstance(_exc, AttributeError):
        print("Kiểm tra tên hàm hoặc thuộc tính sau dấu chấm, kể cả chữ hoa và chữ thường.", file=sys.stderr)
    elif isinstance(_exc, IndexError):
        print("Gợi ý: Kiểm tra chỉ số và độ dài dãy bằng len(). Với dãy có n phần tử, chỉ số từ đầu chạy từ 0 đến n - 1.", file=sys.stderr)
    elif isinstance(_exc, KeyError):
        print("Gợi ý: Kiểm tra khóa có trong từ điển bằng 'key in d'. Nếu cần giá trị mặc định, dùng d.get(key, mac_dinh).", file=sys.stderr)
    elif isinstance(_exc, ZeroDivisionError):
        print("Gợi ý: Kiểm tra số chia trước phép /, // hoặc %. Xử lý riêng trường hợp số chia bằng 0.", file=sys.stderr)
    elif isinstance(_exc, ValueError) and str(_exc).startswith(("invalid literal for int()", "could not convert string to float")):
        print("Gợi ý: Kiểm tra chuỗi trước khi đổi sang số. int('12') nhận chuỗi số nguyên. Với số thập phân, thử float('3.5').", file=sys.stderr)
    elif isinstance(_exc, TypeError) and ("can only concatenate str" in str(_exc) or ("unsupported operand type" in str(_exc) and "'str'" in str(_exc))):
        print("Gợi ý: input() trả về chuỗi. Nếu cần tính toán, đổi dữ liệu số bằng int() hoặc float(). Nếu cần ghép chữ, dùng str() hoặc f-string.", file=sys.stderr)
    elif isinstance(_exc, TypeError) and "object is not callable" in str(_exc):
        print("Gợi ý: Kiểm tra tên trước dấu (). Dùng [] để lấy phần tử của dãy. Nếu đã gán một giá trị cho tên hàm như sum, hãy đổi tên biến đó.", file=sys.stderr)
    elif isinstance(_exc, EOFError):
        print("Đã kết thúc luồng nhập. Bạn có thể chạy lại hoặc bổ sung dữ liệu ở thẻ Đầu vào.", file=sys.stderr)
sys.stdout.flush()
sys.stderr.flush()
sys.stdin, sys.stdout, sys.stderr = _streams
sys.path, sys.argv = _path, _argv
os.chdir('/home/pyodide')
_workspace_modules = []
for _name, _module_obj in list(sys.modules.items()):
    if not isinstance(_module_obj, type(sys)):
        continue
    _attrs = vars(_module_obj)
    _locations = [_attrs.get('__file__')]
    if _attrs.get('__file__') is None and _attrs.get('__path__') is not None:
        _locations.extend(_attrs['__path__'])
    if any(isinstance(p, str) and os.path.abspath(p).startswith(('/home/pyodide/', '/tmp/')) for p in _locations):
        _workspace_modules.append(_name)
for _name in _workspace_modules:
    sys.modules.pop(_name, None)
for _dir in list(sys.path_importer_cache):
    if _dir == os.getcwd() or _dir.startswith(('/home/pyodide/', '/tmp/')):
        sys.path_importer_cache.pop(_dir, None)
linecache.clearcache()
if 'matplotlib.pyplot' in sys.modules:
    sys.modules['matplotlib.pyplot'].close('all')
_reusable = not _loop.is_closed() and not (asyncio.all_tasks(_loop) - _initial_tasks)
`)
    scope.set('_at_driver', compiledDriver)
    await runtime.runPythonAsync('await eval(_at_driver)', {globals:scope})
    const ok = scope.get('_ok')
    if (ok && !reuseProgram) {
      lastProgram?.code.destroy()
      lastProgram = {name:data.name, source:data.code, code:scope.get('_compiled')}
    }
    fs.chdir('/')
    for (const path of ['/tmp',folder]) fs.unmount(path)
    fs.chdir(folder)
    flush()
    post({type:'done',ok,reusable:scope.get('_reusable'),ms:performance.now()-execTime})
  } catch (err) {
    flush()
    post({type:'failure',message: String(err.message || err),ms:performance.now()-start})
  } finally {scope?.destroy()}
}
