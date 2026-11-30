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
