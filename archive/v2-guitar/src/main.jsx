import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import './index.css'

// Flag 3 of 5 lives in the console, for anyone who opens DevTools.
console.log(
  '%cHi there.%c\nIf you opened the console, you were probably looking for this.\nFlag 3 of 5: AT{d3vt00ls_4r3_y0ur_fr13nd}\nHand it in at the bottom of any page.',
  'font: bold 16px monospace',
  'font: 13px monospace',
)

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)
