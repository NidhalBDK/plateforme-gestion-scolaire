# ESIEA — Back-office Scolarité (frontend-scolarite)

Application web back-office de gestion des inscriptions étudiantes.
Architecture **Components-Stores-Routes** : Custom Elements (Web Component API) + MobX + routeur hash.

## Stack (conforme aux consignes)
- **Vanilla JS** (aucun framework frontend) — composants = Custom Elements standard
- **lit-html** pour les templates, **MobX** pour les stores (State-Computed-Action)
- **CSS** classes Quasar (réutilisées) + CSS maison, sans pré/post-processeur
- **Supabase local (Docker)** comme backend — pas de cloud
- **localbase** (IndexedDB) pour la persistance/offline
- **Vite** dev server
- Tests **Playwright** + couverture **Istanbul** (vite-plugin-istanbul) + rapport **NYC**

## Démarrer

### 1. Backend Supabase local (Docker requis)
```bash
# à la racine du projet (où se trouve le dossier supabase/)
npx supabase start
npx supabase db reset      # applique migrations/0001_dossiers.sql + seed.sql
```
Récupère les clés affichées (`npx supabase status`) et renseigne `.env.local` :
```
VITE_SUPABASE_URL=http://127.0.0.1:54321
VITE_SUPABASE_ANON_KEY=<publishable key>
SUPABASE_SERVICE_ROLE_KEY=<secret key>
```

### 2. Frontend
```bash
npm install
npm run dev          # http://localhost:3001
```

## Tests & couverture
```bash
npm run test                 # lance Playwright (15 tests)
npm run test:coverage        # lance les tests avec instrumentation Istanbul
npm run coverage:report      # génère le rapport HTML dans coverage-report/
```
Les tests sont **déterministes** : ils utilisent le hook `store.__testLogin()` (jeu de
démonstration), donc ils passent sans dépendre d'un compte agent pré-créé. La couverture
est collectée via `tests/coverage-fixture.js` (extraction de `window.__coverage__`).

## Structure
```
src/
  api/supabase.js                        client Supabase (clés via .env.local)
  front/
    store/store.js                       store MobX (State-Computed-Action)
    router/router.js                     routeur hash + garde d'auth
    styles/main.css                      styles (Quasar + maison)
    ces/
      layouts/                           ce-admin-search-layout, ce-admin-details-layout
      views/                             ce-login-view-scolarite + admin-views/*
    subs/
      nav/                               sidebar, header haut, barre d'onglets détail
      forms/admin/                       cartes form (inscription, financier, infos, docs…)
supabase/
  migrations/0001_dossiers.sql           schéma table dossiers + RLS
  seed.sql                               5 dossiers de démonstration
tests/
  scolarite.spec.js                      15 tests E2E Playwright
  coverage-fixture.js                    collecte de couverture
```
