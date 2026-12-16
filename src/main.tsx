import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './styles.css'
import App from './App'
// warm up the reader font early so the Trace canvas draws letters with it
document.fonts?.load('700 100px Andika', 'aAbB').catch(() => {})
createRoot(document.getElementById('root')!).render(<StrictMode><App /></StrictMode>)
