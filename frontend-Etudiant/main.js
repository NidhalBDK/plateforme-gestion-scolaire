// main.js
// Point d'entrée de l'application ESIEA Inscription.
// Architecture : Components-Stores-Routes (Web Component API + MobX + hash router)
// main.js monte le bon Custom Element selon l'étape du store — pas de renderXxx().

import './src/front/styles/quasar-classes.css';
import './src/front/styles/main.css';

// ── Custom Elements ───────────────────────────────────────────────────────────
import './src/front/ces/layouts/ce-student-layout.js';
import './src/front/ces/views/ce-login-view.js';
import './src/front/ces/views/ce-reset-password-view.js';
import './src/front/ces/views/student-views/ce-student-legalrep-data-view.js';
import './src/front/ces/views/student-views/ce-student-sponsor-data-view.js';
import './src/front/ces/views/student-views/ce-student-sponsor-document-upload-view.js';
import './src/front/ces/views/student-views/ce-scholarship-view.js';
import './src/front/ces/views/student-views/ce-confirmation-view.js';
import './src/front/subs/nav/ce-student-views-top-nav-bar.js';
import './src/front/subs/nav/ce-student-views-bottom-previous-next-bar.js';
import './src/front/subs/forms/login/ce-student-login-form-card.js';
import './src/front/subs/forms/login/ce-admin-login-form-card.js';
import './src/front/subs/forms/login/ce-reset-password-form-card.js';
import './src/front/subs/forms/student/ce-student-view-student-data-form-card.js';
import './src/front/subs/forms/student/ce-student-view-legalrep-data-form-card.js';
import './src/front/subs/forms/student/ce-student-view-sponsor-data-form-card.js';
import './src/front/subs/forms/student/ce-student-view-student-document-upload-form-card.js';
import './src/front/subs/forms/student/ce-student-view-sponsor-document-upload-form-card.js';
import './src/front/subs/forms/student/ce-student-view-scholarship-form-card.js';
import './src/front/subs/chat/ce-chat-window.js';
import './src/front/ces/views/student-views/ce-student-admission-view.js';

// ── Store + Router ────────────────────────────────────────────────────────────
import { store } from './src/front/store/store.js';
import { autorun } from 'mobx';
import { router } from './src/front/router/router.js';

// Table étape → slug URL
const SLUG_BY_STEP = {
  0: '/login', 1: '/admission', 2: '/coordonnees',
  3: '/responsables', 4: '/documents', 5: '/bourse', 6: '/confirmation',
};
const STEP_BY_SLUG = Object.fromEntries(Object.entries(SLUG_BY_STEP).map(([k, v]) => [v, +k]));
STEP_BY_SLUG['/'] = 0;

// Table étape → balise Custom Element
const TAG_BY_STEP = {
  0: 'ce-login-view',
  1: 'ce-student-layout',
  2: 'ce-student-layout',
  3: 'ce-student-layout',
  4: 'ce-student-layout',
  5: 'ce-student-layout',
  6: 'ce-student-layout',
};

// Hash → store
Object.keys(STEP_BY_SLUG).forEach(slug => {
  router.on(slug, () => {
    const n = STEP_BY_SLUG[slug];
    if (store.currentStep !== n) store.allerEtape(n);
  });
});

// Store → hash
autorun(() => {
  const slug = SLUG_BY_STEP[store.currentStep] ?? '/login';
  const current = window.location.hash.replace(/^#/, '') || '/';
  if (current !== slug) history.replaceState(null, '', '#' + slug);
});

// Store → DOM : injecte le bon Custom Element selon l'étape
let _currentTag = null;
autorun(() => {
  const step = store.currentStep;
  if (step > 0 && !store.user) { store.allerEtape(0); return; }
  const app = document.getElementById('app');
  if (!app) return;
  const tag = TAG_BY_STEP[step] || 'ce-login-view';
  if (_currentTag !== tag) {
    app.innerHTML = `<${tag}></${tag}>`;
    _currentTag = tag;
  }
});
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js')
      .then(() => console.log('[PWA] Service Worker enregistré'))
      .catch((err) => console.warn('[PWA] Échec enregistrement SW :', err));
  });
}