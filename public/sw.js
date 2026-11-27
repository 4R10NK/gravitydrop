// Service worker: gör att spelet fungerar offline när det är installerat på hemskärmen.
// Strategi "nätet först": finns internet hämtas allt som vanligt (då får man alltid senaste versionen),
// och en kopia sparas i cachen. Utan internet används kopian. Enkelt och kan aldrig fastna på en gammal version.
// Byt CACHE om strategin ändras, så rensas gamla cachar bort.
const CACHE = 'gravitydrop-v1'

self.addEventListener('install', event => {
  // Spara startsidan direkt, så att appen kan öppnas offline även innan något annat cachats.
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(['./', './index.html'])))
  self.skipWaiting()
})

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(key => key !== CACHE).map(key => caches.delete(key))))
      .then(() => self.clients.claim()),
  )
})

self.addEventListener('fetch', event => {
  const { request } = event
  if (request.method !== 'GET') return
  event.respondWith(
    fetch(request)
      .then(response => {
        // Spara en kopia (även typsnitt från Google Fonts) till nästa gång man är offline.
        if (response.ok || response.type === 'opaque') {
          const copy = response.clone()
          caches.open(CACHE).then(cache => cache.put(request, copy))
        }
        return response
      })
      .catch(() =>
        caches.match(request).then(cached => cached || (request.mode === 'navigate' ? caches.match('./index.html') : undefined)),
      ),
  )
})
