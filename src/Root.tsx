// Wide screens get the desktop page, with the app in a phone. The phone loads this same page
// in an iframe, which must show only the app, so a page inside a frame never shows the desktop.
import { useSyncExternalStore } from 'react'
import App from './App'
import DesktopPage from './components/DesktopPage'

const desktopQuery = window.matchMedia('(min-width: 1024px)')
const inFrame = window.self !== window.top

function subscribe(onChange: () => void) {
  desktopQuery.addEventListener('change', onChange)
  return () => desktopQuery.removeEventListener('change', onChange)
}

export default function Root() {
  const wide = useSyncExternalStore(subscribe, () => desktopQuery.matches)
  return wide && !inFrame ? <DesktopPage /> : <App />
}
