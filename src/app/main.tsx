import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { App } from './App'
import '../styles/tokens.css'
import '../styles/global.css'
import '../styles/studio.css'
import '../styles/canvas.css'
import '../styles/diagnostics.css'
import '../styles/export.css'
import '../styles/diagram-themes.css'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
