import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import './index.css'

// A note for anyone who opens DevTools.
console.log(
  '%calex_%c\nYou opened the console. Good instinct.\nIf you find a bug on this site, .well-known/security.txt says where to send it.',
  'font: bold 16px monospace; color: #4d8dff',
  'font: 13px monospace',
)

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)
