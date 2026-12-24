// The pressed look for buttons. CSS :active shows late or not at all on touch screens (the
// browser first waits to see whether the touch is a scroll), so buttons are marked pressed as soon
// as a finger or mouse goes down. The mark goes on release, on cancel, or once the pointer moves,
// so a drag or scroll that starts on a button doesn't leave it looking pressed.
const MOVE_LIMIT = 8 // px

export function showPresses() {
  let pressed: Element | null = null
  let startX = 0
  let startY = 0
  const release = () => {
    pressed?.classList.remove('is-pressed')
    pressed = null
  }
  document.addEventListener(
    'pointerdown',
    (e) => {
      release()
      if (!e.isPrimary || (e.pointerType === 'mouse' && e.button !== 0)) return
      const button = e.target instanceof Element ? e.target.closest('button') : null
      if (!button || button.disabled) return
      pressed = button
      startX = e.clientX
      startY = e.clientY
      button.classList.add('is-pressed')
    },
    { capture: true, passive: true },
  )
  document.addEventListener(
    'pointermove',
    (e) => {
      if (pressed && Math.hypot(e.clientX - startX, e.clientY - startY) > MOVE_LIMIT) release()
    },
    { capture: true, passive: true },
  )
  document.addEventListener('pointerup', release, { capture: true })
  document.addEventListener('pointercancel', release, { capture: true })
  window.addEventListener('blur', release)
}
