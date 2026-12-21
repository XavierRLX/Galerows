import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { Entry } from './app/Entry'
import { webInstall } from './app/webInstall'
import './styles/globals.css'

// Capture the one-shot event before the lazy landing module loads.
const stop = webInstall.start()
if (import.meta.hot && stop) import.meta.hot.dispose(stop)

createRoot(document.getElementById('root')!).render(<StrictMode><Entry /></StrictMode>)
