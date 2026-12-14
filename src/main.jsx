// Entry point: mounts <App /> on #root.
// StrictMode runs effects twice in development, so API calls appear doubled in dev only.

import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
