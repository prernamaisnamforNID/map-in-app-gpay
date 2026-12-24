import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './styles/theme.css'
import './styles/app.css'
import './styles/memories.css'
import './styles/desktop.css'
import Root from './Root.tsx'
import { showPresses } from './utils/press'

showPresses()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Root />
  </StrictMode>,
)
