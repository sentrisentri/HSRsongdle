import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'

const root = document.getElementById('root')

if (!root) {
  console.error('Root element not found')
} else {
  try {
    createRoot(root).render(
      <StrictMode>
        <App />
      </StrictMode>,
    )
  } catch (err) {
    console.error('Failed to mount App:', err)
    root.innerHTML = `<pre style="white-space:pre-wrap;color:#b00;background:#f8d7da;padding:1rem;border-radius:6px">Error mounting React app:\n${err.stack || err}</pre>`
  }
}
