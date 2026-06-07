// src/main.js
// Point d'entrée du back-office scolarité ESIEA.
// Architecture Components-Stores-Routes :
//   - le router (hash) met à jour store.currentPage
//   - cet autorun monte le bon Custom Element layout selon la page
//   - chaque layout/vue se re-rend seul via ses propres autorun MobX
// Aucun renderXxx() : tout passe par les Custom Elements.

import './front/styles/quasar-classes.css';
import './front/styles/main.css';

// ── Custom Elements (layouts + login ; les vues/forms sont importés par les layouts) ──
import './front/ces/layouts/ce-admin-search-layout.js';
import './front/ces/layouts/ce-admin-details-layout.js';
import './front/ces/views/ce-login-view-scolarite.js';

// ── Store + Router ─────────────────────────────────────────────────────────────
import { store } from './front/store/store.js';
import { autorun } from 'mobx';
import { initRouter } from './front/router/router.js';

// page → balise du Custom Element à monter dans #app
const TAG_BY_PAGE = {
  login:     'ce-login-view-scolarite',
  dashboard: 'ce-admin-search-layout',
  liste:     'ce-admin-search-layout',
  detail:    'ce-admin-details-layout',
};

let _currentTag = null;

// Réactivité principale : monte le bon layout quand la page change.
// On ne remplace le DOM que si la balise change (les layouts gèrent leur propre
// contenu réactif), pour éviter de détruire/recréer l'arbre à chaque mutation.
autorun(() => {
  const page = store.currentPage;
  const app = document.getElementById('app');
  if (!app) return;

  const tag = TAG_BY_PAGE[page] || 'ce-login-view-scolarite';
  if (_currentTag !== tag) {
    app.innerHTML = `<${tag}></${tag}>`;
    _currentTag = tag;
  }
});

// ── Initialisation au démarrage ──────────────────────────────────────────────
initRouter();                   // branche le routeur hash sur l'historique
store.chargerDepuisIndexedDB(); // restaure le cache local (offline / PWA)
store.verifierSession();        // auto-login si une session Supabase est active

// Ctrl+P : focus sur la recherche, ou navigation vers la liste si absente
document.addEventListener('keydown', (e) => {
  if (e.ctrlKey && e.key === 'p') {
    e.preventDefault();
    const input = document.querySelector('.filter-input');
    if (input) { input.focus(); input.select(); }
    else if (store.currentPage !== 'liste') store.allerPage('liste');
  }
});
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js')
      .then(() => console.log('[PWA] Service Worker enregistré'))
      .catch((err) => console.warn('[PWA] Échec enregistrement SW :', err));
  });
}