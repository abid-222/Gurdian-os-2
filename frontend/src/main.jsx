/* OWNER: Abir (2nd Lead - Frontend / UI / 3D)
   PURPOSE: React entry point + CSS imports
   VIVA: be ready to explain the input, the processing and the output of this file. */
import React from 'react'
import ReactDOM from 'react-dom/client'
import '@fontsource/jetbrains-mono/400.css'
import '@fontsource/jetbrains-mono/700.css'
import App from './App'
import './theme/theme.css'
import './theme/holo3d.css'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)
