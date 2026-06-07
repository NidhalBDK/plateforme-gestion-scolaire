// sw.js — Service Worker ESIEA Inscription
// Cache les ressources statiques pour le mode offline (PWA Sprint 3).
// Stratégie : Cache First pour les assets, Network First pour les requêtes API.

const CACHE_NAME = 'esiea-inscription-v1';

// Ressources à mettre en cache au démarrage
const ASSETS_TO_CACHE = [
  '/',
  '/index.html',
];

// Installation : on met en cache les ressources statiques
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS_TO_CACHE))
  );
  self.skipWaiting();
});

// Activation : on supprime les anciens caches
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

// Fetch : Cache First pour les assets, Network First pour Supabase/API
self.addEventListener('fetch', (event) => {
  const url = new URL(event.request.url);

  // Ne pas intercepter les requêtes Supabase (auth, DB, storage)
  if (url.hostname.includes('supabase') || url.hostname.includes('127.0.0.1')) {
    return;
  }

  event.respondWith(
    caches.match(event.request).then((cached) => {
      if (cached) return cached;
      return fetch(event.request).then((response) => {
        // On met en cache uniquement les réponses valides
        if (response && response.status === 200 && response.type === 'basic') {
          const clone = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
        }
        return response;
      }).catch(() => {
        // Offline : retourner la page principale en fallback
        if (event.request.mode === 'navigate') {
          return caches.match('/index.html');
        }
      });
    })
  );
});