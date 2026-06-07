// src/front/router/router.js
// Routeur hash déclaratif : chaque pattern RegExp met à jour store.currentPage.
// Les routes protégées (dashboard/liste/detail) renvoient au login tant qu'aucun
// utilisateur n'est connecté ; verifierSession() prend le relais pour l'auto-login.

import { runInAction } from 'mobx';
import { store } from '../store/store.js';

function estConnecte() { return !!store.utilisateur; }

const ROUTES = [
  {
    // #detail/<id>
    pattern: /^#?detail\/(.+)$/,
    handler: (m) => runInAction(() => {
      if (!estConnecte()) { store.currentPage = 'login'; return; }
      store.selectedDossierId = m[1];
      store.activeTab         = 'inscription';
      store.currentPage       = 'detail';
    }),
  },
  {
    pattern: /^#?liste$/,
    handler: () => runInAction(() => { store.currentPage = estConnecte() ? 'liste' : 'login'; }),
  },
  {
    pattern: /^#?dashboard$/,
    handler: () => runInAction(() => { store.currentPage = estConnecte() ? 'dashboard' : 'login'; }),
  },
  {
    // login + route vide
    pattern: /^#?login$|^$/,
    handler: () => runInAction(() => { store.currentPage = estConnecte() ? 'dashboard' : 'login'; }),
  },
];

function resoudreHash() {
  const hash = window.location.hash.replace(/^#/, '');
  for (const route of ROUTES) {
    const m = hash.match(route.pattern);
    if (m) { route.handler(m); return; }
  }
  // Hash inconnu → login (ou dashboard si déjà connecté)
  runInAction(() => { store.currentPage = estConnecte() ? 'dashboard' : 'login'; });
}

export function initRouter() {
  window.addEventListener('hashchange', resoudreHash);
  resoudreHash();
}
