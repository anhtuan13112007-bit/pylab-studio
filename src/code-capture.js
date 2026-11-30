import {highlightCode} from '@lezer/highlight'
import {domToBlob} from 'modern-screenshot'
import {colors, pythonSupport} from './editor.js'
import {capturePlot} from './plots.js'

function element(tag, cls, text) {
  const node = document.createElement(tag)
  node.className = cls
  if (text !== undefined) node.textContent = text
  return node
}

function appendCode(sheet, source) {
  const code = source.replace(/\r\n?/g,'\n')
  let count = 0, content
  function line() {
    const row = element('div','capture-row')
    content = element('div','capture-text')
    row.append(element('span','capture-number',String(++count)),content)
    sheet.append(row)
  }
  line()
  highlightCode(code,pythonSupport.language.parser.parse(code),colors,(text,cls) => {
    content.append(cls ? element('span',cls,text) : document.createTextNode(text))
  },line)
  sheet.style.setProperty('--digits',String(String(count).length))
}

async function appendTerminal(sheet) {
  const command = document.getElementById('command').textContent
  sheet.append(element('div','capture-term capture-heading','Terminal'))
  if (command) sheet.append(element('div','capture-term capture-command',command))
  let line
  const images = []
  for (const node of document.getElementById('output').children) {
    if (node.matches('figure')) {
      const figure = element('div','capture-term capture-plot')
      const image = document.createElement('img')
      const original = node.querySelector('img')
      images.push(capturePlot(original.src).then(async url => {
        if (!url) throw Error('Đồ thị đã thay đổi. Hãy chụp lại.')
        image.src = url
        await image.decode()
      }))
      figure.append(image,element('div','',original.alt))
      sheet.append(figure); line = null
    } else {
      const pieces = node.textContent.split('\n')
      for (let i = 0; i < pieces.length; i++) {
        if (!line || i) {
          line = element('div','capture-term capture-output')
          sheet.append(line)
        }
        line.append(element('span',node.className,pieces[i]))
      }
    }
  }
  const result = document.getElementById('prediction-result')
  if (!result.hidden) {
    for (const part of result.querySelectorAll('strong,dt,dd')) {
      sheet.append(element('div','capture-term capture-output',part.textContent))
    }
  }
  await Promise.all(images)
}

// Keep each PNG within common canvas limits. Break at logical rows whenever
// possible, and at visual line boundaries for a single very long wrapped row.
function paginate(sheet, lineHeight) {
  const limit = Math.floor(7900 / lineHeight) * lineHeight
  const pages = []
  let page = [], used = 0
  for (const row of sheet.children) {
    const height = Math.ceil(row.getBoundingClientRect().height)
    if (used && used + height > limit) {pages.push(page); page = []; used = 0}
    for (let offset = 0; offset < height; offset += limit) {
      const part = Math.min(limit,height-offset)
      page.push({row,offset,part,whole:part === height})
      used += part
      if (used >= limit) {pages.push(page); page = []; used = 0}
    }
  }
  if (page.length) pages.push(page)
  return pages
}

export async function capturePanes(entry, withTerminal) {
  const host = element('div','capture-host')
  host.inert = true
  host.setAttribute('aria-hidden','true')
  const sheet = element('div','capture-sheet')
  const size = parseFloat(getComputedStyle(document.querySelector('#editor .cm-editor')).fontSize)
  const lineHeight = Math.ceil(size * 1.65)
  sheet.style.fontSize = size + 'px'
  sheet.style.lineHeight = lineHeight + 'px'
  sheet.style.setProperty('--capture-line',lineHeight + 'px')
  host.append(sheet)
  sheet.append(element('div','capture-heading',entry.name))
  appendCode(sheet,entry.code)
  document.body.append(host)
  try {
    if (withTerminal) await appendTerminal(sheet)
    const pages = paginate(sheet,lineHeight)
    const base = entry.name.slice(0,-3) + (withTerminal ? '-terminal' : '')
    const parts = Object.create(null)
    for (const [index,page] of pages.entries()) {
      sheet.replaceChildren()
      for (const {row,offset,part,whole} of page) {
        if (whole) sheet.append(row)
        else {
          const slice = element('div','capture-slice')
          const copy = row.cloneNode(true)
          slice.style.height = part + 'px'
          copy.style.transform = 'translateY(-' + offset + 'px)'
          slice.append(copy); sheet.append(slice)
        }
      }
      const png = await domToBlob(sheet,{type:'image/png',scale:1,font:false})
      if (pages.length === 1) return {blob:png, filename:base + '.png'}
      parts['trang-' + String(index+1).padStart(String(pages.length).length,'0') + '.png'] = new Uint8Array(await png.arrayBuffer())
    }
    const {zipSync} = await import('fflate')
    return {blob:new Blob([zipSync(parts,{level:0})],{type:'application/zip'}),filename:base+'.zip'}
  } finally {host.remove()}
}
