import React from 'react'
import ReactDOM from 'react-dom/client'
import App from '@/App.jsx'
import '@/index.css'

// Appen startar alltid på menyn, även om den stängdes mitt i en nivå (HashRouter minns annars
// adressen). Pågående nivå är sparad och fortsätts via Continue.
if (window.location.hash && window.location.hash !== '#/') {
  window.history.replaceState(null, '', '#/')
}

// PWA: registrera service workern (offline stöd). Bara i den byggda versionen på https,
// inte under `npm run dev` (då skulle den cacha filer man håller på att ändra).
if (import.meta.env.PROD && 'serviceWorker' in navigator && window.location.protocol === 'https:') {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => { /* utan offline stöd fungerar spelet ändå */ })
  })
}

// Annonser och köp (AdManager, PurchaseService, AdService) startas här i fas 2b.

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
)
