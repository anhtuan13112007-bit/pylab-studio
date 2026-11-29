import { capturePlot } from './plots.js'

export function setupEditorZoom(editor) {
  const key = 'at-python.editor.zoom'
  const smaller = document.getElementById('zoom-out')
  const bigger = document.getElementById('zoom-in')
  const reset = document.getElementById('zoom-reset')
  let percent = 100
  try {
    const saved = Number(localStorage.getItem(key))
    if (saved >= 70 && saved <= 200 && saved % 10 === 0) percent = saved
  } catch {}
  function apply() {
    document.getElementById('editor').style.setProperty('--code-scale', percent / 100)
    reset.textContent = percent + '%'
    smaller.disabled = percent <= 70
    bigger.disabled = percent >= 200
    editor.measure()
  }
  function change(value) {
    percent = value
    apply()
    try { localStorage.setItem(key, String(value)) } catch {}
  }
  smaller.onclick = () => change(percent - 10)
  bigger.onclick = () => change(percent + 10)
  reset.onclick = () => change(100)
  apply()
}

export async function capturePanes(withTerminal) {
  const { domToBlob } = await import('modern-screenshot')
  const node = document.querySelector(withTerminal ? '.panels' : '.editor-pane')
  const rootStyle = getComputedStyle(document.documentElement)
  const backgroundColor = rootStyle.getPropertyValue('--page').trim()
  return domToBlob(node, {
    type: 'image/png', scale: Math.min(2, window.devicePixelRatio || 1), backgroundColor,
    font: false, fetchFn: capturePlot, features: {restoreScrollPosition: true},
    filter: child => !(child instanceof Element && (child.hidden || child.matches('.tools, .zoom-tools, .size-grip, #clear, .cm-cursorLayer, .cm-tooltip'))),
    onCloneEachNode(clone) {
      if (!(clone instanceof HTMLElement)) return
      // Keep text readable when the live panes sit over a photo or video.
      if (clone.classList.contains('editor-pane')) {
        clone.style.backgroundColor = document.documentElement.dataset.editorContrast === 'bright' ? '#202822' : rootStyle.getPropertyValue('--surface')
      }
      if (clone.classList.contains('terminal-pane')) clone.style.backgroundColor = '#15221b'
    }
  })
}
