import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { Entry } from './app/Entry'
import './styles/globals.css'

createRoot(document.getElementById('root')!).render(<StrictMode><Entry /></StrictMode>)
