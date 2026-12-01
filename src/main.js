import './style.css'
import plotBackend from './matplotlib-backend.py?raw'
import { displayPlot, clearPlots } from './plots.js'
import './editor-colors.css'
import { createEditor, suggestedPackages } from './editor.js'
import { starter, examples } from './examples.js'
import { readWorkspace, writeWorkspace, validName, availableName, filesIn, moveFile } from './storage.js'
import { renderFileTree } from './file-tree.js'
import { setupEditorZoom } from './editor-tools.js'
import {SnippetStore} from './snippet-store.js'
import {setupSnippetDialog} from './snippet-dialog.js'
import { icon, renderIcons } from './icons.js'
import { setupAppearance } from './appearance.js'
import { setupPaneSizing } from './pane-sizing.js'
import './pointer-effects.js'
// The notebook exporter is loaded when a notebook is requested.
import { closeInput, requestInput } from './terminal.js'
import { filesForRun, checkPackages } from './run-permissions.js'
import { startSandbox, discardPythonSession as closeInterpreter } from './sandbox.js'

const permissions = new Map()
const accessFor = id => permissions.get(id) || {sharedIds:[], online:false}

const $ = id => document.getElementById(id)
const all = selector => [...document.querySelectorAll(selector)]
const elem = (name, className, text) => {
  const el = document.createElement(name)
  if (className) el.className = className
  if (text !== undefined) el.textContent = text
  return el
}
renderIcons()
const workspace = readWorkspace()
const snippets = new SnippetStore()
const current = () => workspace.files.find(f=>f.id===workspace.active)
let task = null, saveTimer = 0, toastTimer = 0
let view = 'studio'
let preparation = null, prepareTimer = 0, preparedPlan = '', ranInSession = false
let preparedPackages = []
const editor = createEditor($('editor'), current().code, code => {
  current().code = code; scheduleSave(); schedulePreparation()
}, (line,col) => { $('cursor').textContent = 'Dòng '+line+', cột '+col }, runOrStop,snippets)
setupAppearance(notify)
setupPaneSizing()
setupEditorZoom(editor)

function notify(message) {
  clearTimeout(toastTimer); $('toast').textContent=message; $('toast').hidden=false
  toastTimer=setTimeout(()=>{$('toast').hidden=true},3000)
}
function savedStatus(message, symbol) {
  $('saved').replaceChildren(icon(symbol),elem('span','',message))
  $('saved').title=message
}
function persist() {
  clearTimeout(saveTimer)
  if (writeWorkspace(workspace)) savedStatus('Đã lưu trên máy','cloud-check')
  else savedStatus('Lưu thất bại · hãy tải tệp','cloud-off')
}
function scheduleSave() {
  if (!saveTimer) savedStatus('Đang lưu…','clock-3')
  clearTimeout(saveTimer); saveTimer=setTimeout(()=>{saveTimer=0;persist()},250)
}
window.addEventListener('pagehide',()=>{
  if(task)stop()
  discardPythonSession()
  persist()
})
document.addEventListener('visibilitychange',()=>{if(document.hidden)persist()})

function setTheme(theme) {
  document.documentElement.dataset.theme=theme
  const title = theme==='dark'?'Chuyển sang giao diện sáng':'Chuyển sang giao diện tối'
  $('theme').title=title; $('theme').setAttribute('aria-label',title)
  $('theme').replaceChildren(icon(theme==='dark'?'sun':'moon'))
}
let initialTheme='light'
try { initialTheme=localStorage.getItem('pylab.theme')==='dark'?'dark':'light' } catch {}
setTheme(initialTheme)
$('theme').onclick=()=> {
  const value=document.documentElement.dataset.theme==='dark'?'light':'dark'
  setTheme(value); try {localStorage.setItem('pylab.theme',value)} catch {}
}

const desktop = matchMedia('(min-width:931px)')
const topbarToggle = $('topbar-toggle')
const topbarKey = 'pylab.topbar.collapsed'
function setTopbarCollapsed(hidden) {
  document.body.classList.toggle('topbar-collapsed',hidden)
  $('topbar-content').inert=hidden
  topbarToggle.setAttribute('aria-expanded',String(!hidden))
  const label=hidden?'Mở thanh trên':'Thu thanh trên'
  topbarToggle.title=label
  topbarToggle.setAttribute('aria-label',label)
  editor.measure()
}
try {setTopbarCollapsed(localStorage.getItem(topbarKey)==='true')} catch {}
topbarToggle.onclick=()=>{
  const hidden=topbarToggle.getAttribute('aria-expanded')==='true'
  setTopbarCollapsed(hidden)
  try {localStorage.setItem(topbarKey,String(hidden))} catch {}
}

let collapsed = false
let mobileOpen = false
try { collapsed = localStorage.getItem('pylab.sidebar.collapsed') === 'true' } catch {}

function syncSidebar() {
  const focusMode = document.body.classList.contains('focus-mode')
  const open = !focusMode && (desktop.matches ? !collapsed : mobileOpen)
  document.body.classList.toggle('sidebar-collapsed',collapsed)
  $('sidebar').classList.toggle('open',!desktop.matches && open)
  $('sidebar').inert = !open
  $('scrim').hidden = desktop.matches || !open
  const button = $('menu')
  const label = open ? 'Thu thanh AT Python' : 'Mở thanh AT Python'
  button.title = label
  button.setAttribute('aria-label',label)
  button.setAttribute('aria-expanded',String(open))
  button.replaceChildren(icon(open?'chevron-left':'chevron-right'))
  editor.measure()
}
function closeMenu() { mobileOpen=false;syncSidebar() }
$('menu').onclick=()=>{
  if(document.body.classList.contains('focus-mode')) {
    setFocusMode(false)
    collapsed=false;mobileOpen=true
  } else if(desktop.matches) collapsed=!collapsed
  else mobileOpen=!mobileOpen
  if(desktop.matches) {try {localStorage.setItem('pylab.sidebar.collapsed',String(collapsed))} catch {}}
  syncSidebar()
  if(!desktop.matches && mobileOpen)$('sidebar-close').focus()
}
function dismissDrawer() {closeMenu();$('menu').focus()}
$('sidebar-close').onclick=dismissDrawer
$('scrim').onclick=dismissDrawer
desktop.addEventListener('change',closeMenu)

function setFocusMode(on) {
  document.body.classList.toggle('focus-mode',on)
  mobileOpen=false;syncSidebar()
  const label = on?'Thu gọn bàn làm việc':'Mở rộng bàn làm việc'
  $('focus').title=label; $('focus').setAttribute('aria-label',label); $('focus').replaceChildren(icon(on?'minimize-2':'maximize-2'))
  editor.measure()
}
$('focus').onclick=()=>setFocusMode(!document.body.classList.contains('focus-mode'))

function route() {
  view=location.hash==='#library'?'library':'studio'
  $('studio-page').hidden=view!=='studio';$('library-page').hidden=view!=='library'
  $('crumb-page').textContent=view==='studio'?'Trình soạn thảo':'Thư viện mẫu'
  document.title=$('crumb-page').textContent+' · AT Python'
  for (const btn of all('nav [data-route]')) {
    btn.classList.toggle('selected',btn.dataset.route===view)
    if(btn.dataset.route===view)btn.setAttribute('aria-current','page');else btn.removeAttribute('aria-current')
  }
  if(view==='library')setFocusMode(false)
  closeMenu(); editor.measure(); window.scrollTo(0,0); schedulePreparation(0)
}
function navigate(page) { if(location.hash==='#'+page)route();else location.hash=page }
all('[data-route]').forEach(btn=>{btn.onclick=()=>navigate(btn.dataset.route)})
window.addEventListener('hashchange',route)
function showFiles() {
  $('input-mode').value=current().inputMode || (current().stdin ? 'batch':'terminal')
  renderFileTree($('file-list'), workspace, {openFile, fileOptions, folderOptions, move, toggleFolder(folder) {
    folder.collapsed = !folder.collapsed
    showFiles(); persist()
  }})
  $('filename').textContent=current().name
}
function revealFolder(id) {
  const folder = workspace.folders.find(folder => folder.id === id)
  if (folder) folder.collapsed = false
}
function openFile(file) {
  revealFolder(file.folderId)
  if(current().id!==file.id) {
    if(task)stop()
    discardPythonSession()
    workspace.active=file.id;editor.open(file.code)
    $('stdin').value=file.stdin || ''; resetConsole(); persist()
  }
  showFiles(); navigate('studio');closeMenu();schedulePreparation()
}
function addFile(name,code='',stdin='',source=null,folderId=current().folderId ?? null) {
  const file={id:crypto.randomUUID(),name:availableName(name,filesIn(workspace,folderId)),code,stdin,source,folderId}
  workspace.files.push(file);openFile(file)
  return file
}
const modal=$('modal'), form=modal.querySelector('form')
setupSnippetDialog({store:snippets,editor,dialog,modal,elem,notify})
modal.setAttribute('aria-labelledby','modal-title')
let onSubmit=null
$('modal-close').onclick = () => modal.close()
form.addEventListener('keydown', event => {
  if (event.key === 'Enter' && (event.isComposing || event.keyCode === 229)) event.preventDefault()
})
form.addEventListener('submit',event=>{
  const action=event.submitter?.value ?? 'ok'
  event.preventDefault()
  if(onSubmit)onSubmit(action)
})
modal.addEventListener('click',e=>{if(e.target===modal)modal.close()})
function dialog(title,content,actions,handler) {
  if(modal.open)modal.close()
  $('modal-title').textContent=title;$('modal-body').replaceChildren(content)
  const buttons=actions.map(([value,label,kind])=>{
    const b=elem('button',kind,label); b.type='submit';b.value=value
    if(value==='cancel'){b.type='button';b.onclick=()=>modal.close()}
    return b
  })
  $('modal-actions').replaceChildren(...buttons);onSubmit=handler
  modal.showModal()
  const first=content.querySelector('input, select');if(first){first.focus();if(first.type==='text')first.select()}
}
function folderSelect(folderId) {
  const select = elem('select')
  select.add(new Option('Ngoài thư mục', ''))
  for (const folder of workspace.folders) select.add(new Option(folder.name, folder.id))
  select.value = folderId || ''
  return select
}
function nameDialog(file, folderId = (file || current()).folderId ?? null) {
  const body = elem('div','workspace-fields')
  const label=elem('label','', 'Tên tệp Python')
  const input=elem('input');input.value=file?.name||availableName('bai_tap.py',filesIn(workspace,folderId))
  input.required=true;input.maxLength=79;input.autocomplete='off';label.append(input)
  body.append(label)
  const destination = folderSelect(folderId)
  if (!file && workspace.folders.length) {
    const choose = elem('label','','Lưu trong')
    choose.append(destination);body.append(choose)
    destination.onchange = () => input.setCustomValidity('')
  }
  input.oninput=()=>input.setCustomValidity('')
  dialog(file?'Đổi tên tệp':'Tạo tệp mới',body,[['cancel','Hủy','secondary'],['ok',file?'Đổi tên':'Tạo tệp','primary']],()=>{
    const name=validName(input.value)
    const target = destination.value || null
    if(!name || filesIn(workspace,target).some(f=>f.id!==file?.id&&f.name.toLowerCase()===name.toLowerCase())) {
      input.setCustomValidity(name?'Thư mục này đã có tệp cùng tên.':'Hãy nhập tên tệp hợp lệ, ví dụ bai_tap.py.');input.reportValidity();return
    }
    modal.close()
    if(file){if(task)stop();discardPythonSession();file.name=name;showFiles();persist()} else {addFile(name,'','',null,target);editor.focus()}
  })
}
function folderDialog(folder = null) {
  const label = elem('label','','Tên thư mục')
  const input = elem('input')
  input.required = true; input.maxLength = 76; input.value = folder?.name || ''
  input.placeholder = 'Ví dụ: Bài tập tuần 1'
  input.oninput = () => input.setCustomValidity('')
  label.append(input)
  dialog(folder ? 'Đổi tên thư mục' : 'Tạo thư mục', label,
    [['cancel','Hủy','secondary'],['ok',folder ? 'Đổi tên' : 'Tạo thư mục','primary']], () => {
    const name = input.value.trim()
    if (!name || /[\\/]/.test(name) || ['.','..'].includes(name) || workspace.folders.some(other => other !== folder && other.name.toLowerCase() === name.toLowerCase())) {
      input.setCustomValidity('Hãy nhập tên thư mục riêng, không chứa dấu gạch chéo.')
      input.reportValidity(); return
    }
    if (folder) folder.name = name
    else workspace.folders.push({id:crypto.randomUUID(), name, collapsed:false})
    modal.close(); showFiles(); persist()
  })
}
function folderOptions(folder) {
  const buttons = [['create','Tạo tệp tại đây','primary'],['rename','Đổi tên','secondary']]
  if (!filesIn(workspace, folder.id).length) buttons.push(['remove','Xóa thư mục trống','secondary'])
  dialog(folder.name, elem('p','','Quản lý thư mục làm việc.'),buttons,action => {
    if (action === 'create') {nameDialog(null, folder.id); return}
    if (action === 'rename') {folderDialog(folder); return}
    workspace.folders = workspace.folders.filter(other => other !== folder)
    modal.close(); showFiles(); persist()
  })
}
function move(file, folderId, anchor, after, onError = notify) {
  try { moveFile(workspace, file, folderId, anchor, after) }
  catch (error) {onError(error.message); return false}
  revealFolder(folderId); showFiles(); persist()
  return true
}
function moveDialog(file) {
  const body = elem('div','workspace-fields')
  const target = folderSelect(file.folderId)
  const position = elem('select')
  function listPositions() {
    position.replaceChildren(new Option('Cuối danh sách',''))
    for (const other of filesIn(workspace,target.value || null)) {
      if (other !== file) position.add(new Option('Trước ' + other.name, other.id))
    }
  }
  listPositions(); target.onchange = listPositions
  for (const [title, select] of [['Thư mục đích',target],['Vị trí',position]]) {
    const label = elem('label','',title); label.append(select); body.append(label)
  }
  const error = elem('p','move-error'); error.setAttribute('role','alert'); body.append(error)
  dialog('Di chuyển ' + file.name,body,[['cancel','Hủy','secondary'],['ok','Di chuyển','primary']],() => {
    const anchor = workspace.files.find(other => other.id === position.value)
    if (move(file,target.value || null,anchor,false,message => {error.textContent = message})) modal.close()
  })
}
function fileOptions(file) {
  dialog(file.name,elem('p','','Chọn thao tác cho tệp này.'),[['move','Di chuyển','primary'],['rename','Đổi tên','secondary'],['remove','Xóa tệp','secondary']],action=>{
    if(action==='move'){moveDialog(file);return}
    if(action==='rename'){nameDialog(file);return}
    dialog('Xóa '+file.name+'?',elem('p','','Tệp này sẽ được xóa khỏi không gian trên thiết bị. Bạn có thể tải một bản .py trước khi xóa.'),[['cancel','Giữ tệp','secondary'],['ok','Xóa tệp','primary']],()=>{
      modal.close()
      if(task)stop()
      discardPythonSession()
      const wasCurrent=workspace.active===file.id
      workspace.files=workspace.files.filter(f=>f.id!==file.id)
      if(!workspace.files.length)workspace.files.push({...starter,id:'main'})
      if(wasCurrent){workspace.active=workspace.files[0].id;editor.open(current().code);$('stdin').value=current().stdin||'';resetConsole()}
      showFiles();persist()
    })
  })
}
$('new-file').onclick=()=>nameDialog(null)
$('new-folder').onclick=()=>folderDialog()
$('import').onclick=()=>$('file-input').click()
$('file-input').onchange=async event=>{
  const file=event.target.files[0];event.target.value=''
  if(!file)return
  if(!file.name.toLowerCase().endsWith('.py')||file.size>1024*1024){notify('Chọn tệp .py tối đa 1 MB.');return}
  try { addFile(validName(file.name)||'nhap_tep.py',(await file.text()).replace(/^\uFEFF/,''));notify('Đã nhập tệp Python.') }
  catch { notify('Chưa đọc được tệp. Hãy thử chọn lại.') }
}
function downloadBlob(blob, filename) {
  const url=URL.createObjectURL(blob)
  const link=elem('a');link.href=url;link.download=filename;document.body.append(link);link.click();link.remove()
  setTimeout(()=>URL.revokeObjectURL(url),30000)
}
function download() {
  downloadBlob(new Blob([current().code],{type:'text/x-python;charset=utf-8'}),current().name)
}
$('download').onclick=download
$('capture').onclick = () => {
  const body = elem('div','workspace-fields')
  const choice = elem('label','permission-choice')
  const withTerminal = elem('input'); withTerminal.type = 'checkbox'
  choice.append(withTerminal, document.createTextNode('Chụp kèm toàn bộ Terminal'))
  const note = elem('p','','Chụp toàn bộ tệp, kể cả dòng đang gấp. Bài quá dài sẽ được tải thành nhiều trang PNG trong một tệp ZIP.')
  note.setAttribute('role','status'); body.append(choice,note)
  let busy = false
  dialog('Chụp mã Python',body,[['cancel','Hủy','secondary'],['ok','Tải ảnh PNG','primary']],async () => {
    if (busy) return
    busy = true
    const include = withTerminal.checked
    const entry = current()
    note.textContent = 'Đang tạo ảnh…'
    try {
      const {capturePanes} = await import('./code-capture.js')
      const {blob,filename} = await capturePanes(entry,include)
      if (body.isConnected && modal.open && entry === current()) {
        downloadBlob(blob,filename)
        modal.close()
      }
    } catch {
      note.textContent = 'Chưa tạo được ảnh PNG. Hãy thử lại hoặc giảm cỡ chữ mã.'
    } finally {
      busy = false
    }
  })
}
function openExample(sample) {
  const saved=workspace.files.find(f=>f.source===sample.id)
  if(saved){openFile(saved);notify('Đã mở bản đang lưu của bạn.')}
  else addFile(sample.file,sample.code,sample.stdin||'',sample.id)
}
function card(s) {
  const button=elem('button','example-card'), art=elem('span','sample-icon '+s.color)
  art.append(icon(s.icon));const text=elem('span','card-text')
  text.append(elem('strong','',s.name),elem('small','',s.description))
  button.append(art,elem('span','topic',s.topic),text)
  button.onclick=()=>openExample(s)
  return button
}
for(const topic of new Set(examples.map(s=>s.topic)))$('category').append(new Option(topic,topic))
const normalize=text=>text.toLocaleLowerCase('vi').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replaceAll('đ','d')
function showLibrary() {
  const q=normalize($('search').value.trim()),topic=$('category').value
  const results=examples.filter(s=>(!topic||topic===s.topic)&&normalize([s.name,s.description,s.topic,s.file].join(' ')).includes(q))
  $('library-list').replaceChildren(...results.map(card));$('no-results').hidden=results.length>0
}
$('search').oninput=showLibrary;$('category').onchange=showLibrary;showLibrary()

function tab(input) {
  $('out-panel').hidden=input;$('in-panel').hidden=!input
  for(const [id,active] of [['output-tab',!input],['stdin-tab',input]]) {
    $(id).classList.toggle('active',active);$(id).setAttribute('aria-selected',String(active))
    $(id).tabIndex=active?0:-1
  }
  $('clear').hidden=input
}
$('stdin-tab').onclick=()=>tab(true);$('output-tab').onclick=()=>tab(false)
for(const id of ['output-tab','stdin-tab']) $(id).onkeydown=e=>{
  if(['ArrowLeft','ArrowRight','Home','End'].includes(e.key)){
    e.preventDefault();const input=e.key==='End'||(e.key!=='Home'&&id==='output-tab');tab(input);$(input?'stdin-tab':'output-tab').focus()
  }
}
$('input-mode').onchange=()=>{current().inputMode=$('input-mode').value;scheduleSave()}
$('stdin').oninput=()=>{current().stdin=$('stdin').value;current().inputMode='batch';$('input-mode').value='batch';scheduleSave()}
function status(text,type='') { $('run-state').replaceChildren(elem('span','dot '+type),document.createTextNode(text)) }
function resetConsole() {
  clearPlots();$('output').replaceChildren();$('command').textContent='';$('elapsed').textContent='';tab(false);status('Sẵn sàng')
}
$('clear').onclick=()=>{ clearPlots();$('output').replaceChildren();$('command').textContent='';if(!task){$('elapsed').textContent='';status('Đã xóa kết quả')} }
function runButton(busy) {
  $('run').classList.toggle('running',busy)
  const mac=/Mac|iPhone|iPad/.test(navigator.platform)
  $('run').replaceChildren(icon(busy?'square':'play'),elem('span','',busy?'Dừng':'Chạy mã'),elem('kbd','',mac?'⌘ B':'Ctrl B'))
}
function finish(reuse=false) {
  if(task) {if(reuse)task.release();else task.terminate()}
  task=null;closeInput();runButton(false)
}
function stop() { finish();status('Đã dừng');$('elapsed').textContent='' }
function appendOutput(text,isError=false,isInput=false) {
  const box=$('out-panel'),follow=box.scrollHeight-box.scrollTop-box.clientHeight<36
  const span=elem('span',isError?'stderr':isInput?'echo':'',text);$('output').append(span)
  if(follow)box.scrollTop=box.scrollHeight
}
function discardPythonSession() {
  clearTimeout(prepareTimer)
  preparation?.cancel()
  closeInterpreter()
  preparedPlan = ''; preparedPackages = []; ranInSession = false
}
function sessionKey(entry,access,requirements,files) {
  return JSON.stringify([entry.id,entry.name,access.online,requirements,access.sharedIds,files.map(f=>f.name)])
}
function schedulePreparation(delay = 350) {
  clearTimeout(prepareTimer)
  if (task || ranInSession || view !== 'studio' || document.hidden) return
  prepareTimer = setTimeout(prepareCurrent,delay)
}
function prepareCurrent() {
  if (preparation || task || ranInSession || view !== 'studio' || document.hidden) return
  const entry = current(), access = accessFor(entry.id)
  if (access.online) return
  let files
  try {files = filesForRun(workspace.files,entry,access.sharedIds)} catch {return}
  const key = sessionKey(entry,access,'',files)
  const names = suggestedPackages(files)
  const plan = JSON.stringify([key,names])
  if (plan === preparedPlan) return
  if (preparedPackages.some(name => !names.includes(name))) discardPythonSession()
  preparedPlan = plan
  preparedPackages = names
  let resolve
  const done = new Promise(finish => {resolve=finish})
  function finish(ok) {
    if (preparation?.done !== done) return
    preparation = null
    if (ok) worker.release()
    else worker.terminate()
    resolve()
    if (ok) schedulePreparation()
  }
  const worker = startSandbox(key,{online:false,prepareOnly:true,packages:names,plotBackend},
    data => {if (data.type === 'ready' || data.type === 'failure') finish(data.type === 'ready')},
    () => finish(false))
  preparation = {key, done, cancel:() => finish(false)}
}
async function runOrStop() {
  if(task){stop();return}
  resetConsole();$('command').textContent='$ python '+current().name;status('Đang nạp Python…','busy');runButton(true)
  try {
    const entry = current()
    const access = accessFor(entry.id)
    const interactive = $('input-mode').value==='terminal'
    const job = {
      files:filesForRun(workspace.files,entry,access.sharedIds), name:entry.name, code:entry.code,
      interactive, stdin:interactive ? '' : entry.stdin || '', plotBackend,
      online:access.online, requirements:access.online ? checkPackages(access.requirements).join('\n') : ''
    }
    let characters=0, events=0, images=0, imageBytes=0
    const fail = message => {
      if (task !== worker) return
      finish();status('Lỗi bộ chạy','error');appendOutput(String(message).slice(0,1600),true)
    }
    const key=sessionKey(entry,access,job.requirements,job.files)
    if (!ranInSession && !access.online) job.packages = suggestedPackages(job.files)
    clearTimeout(prepareTimer)
    if (preparedPackages.length) {
      const stillNeeded = job.packages ?? suggestedPackages(job.files)
      if (preparedPackages.some(name => !stillNeeded.includes(name))) discardPythonSession()
      preparedPackages = []
    }
    ranInSession = true
    if (preparation) {
      const pending = preparation
      if (pending.key !== key) pending.cancel()
      else {
        const waiting = {terminate:pending.cancel}
        task = waiting
        await pending.done
        if (task !== waiting) return
        task = null
      }
    }
    const worker=startSandbox(key, job, data=>{
      if(task!==worker)return
      if (++events > 10000) {fail('Đã dừng sau quá nhiều thông báo.');return}
      if(data.type==='packages' && typeof data.name==='string')status('Đang nạp '+data.name.slice(0,180)+'…','busy')
      if(data.type==='stdin' && job.interactive) {
        tab(false);status('Chờ nhập dữ liệu…','busy')
        requestInput(value=>{worker.answer(value);status('Đang chạy…','busy')})
      }
      if(data.type==='running')status('Đang chạy…','busy')
      if(data.type==='text' && typeof data.text==='string' && characters<65580) {
        const part=data.text.slice(0,65580-characters)
        characters+=part.length;appendOutput(part,data.stream==='err',data.stream==='input')
      }
      if(data.type==='plot') {
        if (!(data.png instanceof Blob) || data.png.type!=='image/png' || typeof data.title!=='string'
          || !Number.isSafeInteger(data.id) || !Number.isSafeInteger(data.number)) return
        imageBytes+=data.png.size
        if (++images>48 || data.png.size>8*1024*1024 || imageBytes>32*1024*1024) {
          fail('Đã dừng sau khi đạt giới hạn ảnh của lần chạy.');return
        }
        displayPlot({...data,title:data.title.slice(0,240)},$('output'),$('out-panel'))
      }
      if(data.type==='done' && Number.isFinite(data.ms) && typeof data.ok==='boolean'){
        finish(data.ok && data.reusable===true);status(data.ok?'Hoàn tất':'Có lỗi',data.ok?'':'error')
        $('elapsed').textContent=new Intl.NumberFormat('vi-VN',{maximumFractionDigits:2}).format(data.ms/1000)+' s'
      }
      if(data.type==='failure' && typeof data.message==='string')fail(data.message)
    }, fail)
    task=worker
    if(worker.warm)status('Đang chạy…','busy')
  } catch(err){finish();status('Lỗi bộ chạy','error');appendOutput(err.message,true)}
}
$('run').onclick=runOrStop
$('packages').onclick=()=>{
  const body=elem('div','package-settings')
  const entry = current()
  const access = accessFor(entry.id)
  const choices = []
  const toggle = (text,checked) => {
    const label=elem('label','permission-choice')
    const box=elem('input');box.type='checkbox';box.checked=checked
    label.append(box,document.createTextNode(text));body.append(label)
    return box
  }
  body.append(elem('p','','Mỗi lần chạy và xuất notebook chỉ dùng '+entry.name+' cùng các tệp bạn chọn dưới đây.'))
  for(const file of workspace.files.filter(file=>file.id!==entry.id)) {
    const folder = workspace.folders.find(folder => folder.id === file.folderId)
    choices.push([file.id,toggle(folder ? folder.name + ' / ' + file.name : file.name,access.sharedIds.includes(file.id))])
  }
  const online=toggle('Cho phép bài này tải gói qua Internet trong phiên này',access.online)
  body.append(elem('p','','Mặc định dùng gói đi kèm. Khi bật mạng, mã và thư viện trong bài có thể kết nối tới PyPI và kho tệp PyPI. AT Python tải các gói Pyodide đã khóa từ jsDelivr.'))
  const label=elem('label','','Gói PyPI cho phép cài · mỗi dòng một gói')
  const input=elem('textarea')
  input.value=access.requirements ?? workspace.requirements;input.spellcheck=false;input.placeholder='python-slugify\nhumanize==4.12.3'
  input.oninput=()=>input.setCustomValidity('')
  label.append(input);body.append(label)
  dialog('Gói và tệp của '+entry.name,body,[['export','Xuất notebook','secondary'],['ok','Lưu','primary']],async action=>{
    try {checkPackages(input.value)} catch(error){input.setCustomValidity(error.message);input.reportValidity();return}
    const sharedIds=choices.filter(([,box])=>box.checked).map(([id])=>id)
    try {filesForRun(workspace.files,entry,sharedIds)} catch(error){
      input.setCustomValidity(error.message);input.reportValidity()
      for (const [,box] of choices) box.onchange = () => input.setCustomValidity('')
      return
    }
    if(action==='export'){
      try {const {exportNotebook}=await import('./notebook.js');await exportNotebook(filesForRun(workspace.files,entry,sharedIds),entry,input.value);notify('Đã xuất notebook với các tệp đã chọn.')}
      catch(error){notify(error.message)}
      return
    }
    const requirements=input.value.trim()
    if(online.checked!==access.online || requirements!==(access.requirements || '') ||
      JSON.stringify(sharedIds)!==JSON.stringify(access.sharedIds)) {
      if(task)stop()
      discardPythonSession()
    }
    permissions.set(entry.id,{sharedIds,online:online.checked,requirements})
    workspace.requirements=input.value.trim();persist();modal.close();notify('Đã lưu quyền chạy cho tệp này trong phiên hiện tại.')
  })
}
$('help').onclick=()=>{
  closeMenu()
  const guide=elem('table','feature-guide')
  guide.setAttribute('aria-label','Tra cứu chức năng AT Python')
  const head=guide.createTHead().insertRow()
  for (const label of ['Chức năng','Cách dùng']) {
    const th=elem('th','',label); th.scope='col'; head.append(th)
  }
  const body=guide.createTBody()
  for(const [title,text] of [
    ['Tạo lệnh gọi tắt','Bôi đen một hoặc nhiều dòng Python. Mở Gọi tắt lệnh → Tạo lệnh, đặt tên rồi chọn Lưu lệnh. Bạn cũng có thể nhập đoạn mã trực tiếp. Ví dụ, lưu print(1) với tên /In và print(2) với tên /in. Hai tên gọi này chèn hai đoạn mã khác nhau.'],
    ['Chèn lệnh vào mã','Gõ tên trên một dòng riêng rồi nhấn Tab. Ví dụ, /bien-a chèn a=int(input("nhập a:")). Gõ một phần tên rồi dùng ↑, ↓ và Enter để chọn gợi ý. Trên điện thoại, chạm Chèn cạnh tên lệnh. Đoạn nhiều dòng giữ mức thụt lề tại con trỏ. Ctrl+Z hoàn tác lần chèn.'],
    ['Lệnh yêu thích','Chạm ☆ cạnh tên để bật ★. Trong trình soạn thảo, gõ / ở đầu một dòng để thấy lệnh có sao trước. Gõ tiếp để lọc theo đúng chữ hoa, thường. Chạm ★ trong thư viện để bỏ yêu thích.'],
    ['Tra cứu và sửa lệnh','Danh sách có vạch phân nhóm A–Z theo chữ đầu sau dấu /. /anh và /Anh cùng ở A, /Đếm ở D. Tên bắt đầu bằng số hoặc ký hiệu vào nhóm # cuối danh sách. Nhập đúng kiểu chữ vào ô tìm. Chọn Sửa để đổi tên, đổi mã hoặc xóa lệnh. Mọi tệp trên cùng địa chỉ web dùng chung danh sách.'],
    ['Chạy và dừng','Chọn Chạy mã, Ctrl+B hoặc Ctrl+Enter (⌘ trên Mac). Khi mở bài, web bắt đầu tải các phần của Python song song và chuẩn bị thư viện đi kèm thấy ở đầu mã. Bạn có thể chạy ngay. Lần đầu còn phụ thuộc tốc độ mạng và thiết bị. Chọn Dừng để kết thúc cả phiên.'],
    ['Đọc Terminal','Kết quả print() và thông báo lỗi xuất hiện ở bên phải hoặc bên dưới mã. Khi có lỗi, xem tên tệp và số dòng trong traceback. Số giây ở chân Terminal tính từ lúc bắt đầu thực thi, sau bước nạp môi trường. Nút thùng rác xóa nội dung đang hiển thị.'],
    ['Hình nền và chế độ sáng','Mở Hình nền → Nền toàn trang → Ảnh của tôi, chọn ảnh rồi bấm Lưu giao diện. Ảnh giữ nguyên màu ở chế độ sáng. Muốn thấy rõ ảnh xuyên qua vùng mã hoặc Terminal, kéo thanh Độ trong suốt tương ứng về 100%. Nút mặt trời hoặc mặt trăng đổi chế độ sáng, tối.'],
    ['Kích thước hai khung','Kéo góc có vạch chéo dưới mỗi khung, hoặc bấm vào góc đó để chỉnh chiều rộng và chiều cao. Khi hai khung nằm cạnh nhau, chúng chia sẻ chiều rộng. Chọn Mặc định trong hộp kích thước để đặt lại.'],
    ['Nhập dữ liệu','Khi input() chờ, gõ trong Terminal rồi nhấn Enter. Ctrl+D hoặc EOF kết thúc đầu vào. Trong thẻ Đầu vào có thể chọn dùng các dòng soạn sẵn.'],
    ['Tệp và thư mục','Dấu + mở ô đặt tên tệp. Nhấn Enter để tạo. Biểu tượng thư mục có dấu + tạo thư mục. Kéo tệp lên hoặc xuống, thả vào tên thư mục hoặc vào Ngoài thư mục. Bạn cũng có thể chọn ⋯ → Di chuyển để chọn thư mục và vị trí.'],
    ['Dùng mô-đun','Trong Gói và tệp, đánh dấu các mô-đun cần import. Mỗi mô-đun được chọn cần có tên tệp riêng cho lần chạy.'],
    ['Cỡ chữ và ảnh chụp','Dùng hai nút kính lúp dưới khung mã để đổi cỡ chữ. Bấm vào phần trăm để về 100%. Nút máy ảnh chụp toàn bộ tệp và có thể chụp kèm toàn bộ Terminal.'],
    ['Giữ bài làm','Web tự lưu tại địa chỉ đang mở. Local, GitHub Pages và Vercel có bài và lệnh yêu thích riêng. Bấm biểu tượng tải xuống hoặc Ctrl+S để lấy mã của tệp .py.'],
    ['Thư viện mẫu','Mở Thư viện mẫu ở thanh bên, tìm bài theo tên hoặc chủ đề rồi mở trong trình soạn thảo. Chọn lại cùng bài để tiếp tục bản bạn đã sửa.'],
    ['Di chuyển bằng bàn phím','Trong vùng mã, Tab thụt lề. Bấm Esc rồi Tab để chuyển đến điều khiển kế tiếp.']
  ]) {
    const row=body.insertRow(), label=elem('th','',title)
    label.scope='row'; row.append(label,elem('td','',text))
  }
  dialog('Hướng dẫn sử dụng',guide,[['cancel','Đã hiểu','primary']],null)
}
document.addEventListener('keydown',e=>{
  if(document.querySelector('dialog[open]'))return
  if(view==='studio' && e.shiftKey && e.key==='F5'){e.preventDefault();if(task)stop();return}
  if(e.key==='Escape'){if(mobileOpen)dismissDrawer();else closeMenu();if(document.body.classList.contains('focus-mode'))setFocusMode(false)}
  if(view!=='studio'||(!e.ctrlKey&&!e.metaKey)||e.defaultPrevented)return
  if(e.key==='Enter'||e.key.toLowerCase()==='b'){e.preventDefault();if(!e.repeat)runOrStop()}
  if(e.key.toLowerCase()==='s'){e.preventDefault();persist();download()}
})
showFiles();$('stdin').value=current().stdin||'';tab(false);route();runButton(false)
persist()
// Only the shipped starter is run automatically. Returning work stays editable until Run.
if(view==='studio' && current().id==='main' && current().code===starter.code && workspace.files.length===1 && !workspace.requirements.trim())runOrStop()
else schedulePreparation(0)
document.addEventListener('visibilitychange',()=>{if(!document.hidden)schedulePreparation()})
