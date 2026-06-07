# ESIEA — Inscription Étudiante (frontend-Etudiant)

Application web d'inscription en ligne (parcours étudiant en 6 étapes).
Architecture **Components-Stores-Routes** : Custom Elements + MobX + routeur hash.

## Stack (conforme aux consignes)
- Vanilla JS, Custom Elements (Web Component API), lit-html, MobX (State-Computed-Action)
- CSS (classes Quasar réutilisées), sans pré/post-processeur
- Supabase **local Docker** (backend + auth), table `dossiers` partagée avec le back-office scolarité
- localbase (IndexedDB) pour la persistance/offline ; documents stockés en base64
- Vite ; tests Playwright + couverture Istanbul + rapport NYC

## Démarrer
1. Backend (Docker requis) — voir le projet scolarité : `npx supabase start` + `npx supabase db reset`
2. Renseigner `.env.local` avec les clés de `npx supabase status`
3. `npm install` puis `npm run dev` (http://localhost:3000)

## Tests & couverture
```
npm run test            # 28 tests Playwright (déterministes via __testLogin)
npm run test:coverage   # avec instrumentation Istanbul
npm run coverage:report # rapport HTML dans coverage-report/
```

## Parcours (6 étapes)
1. Admission → 2. Coordonnées (étudiant + tuteur) → 3. Responsables financiers
→ 4. Documents → 5. Bourse + chat administration → 6. Confirmation

## Structure
```
src/
  api/supabase.js
  front/
    store/store.js        store MobX (sync upsert vers dossiers, documents IndexedDB, chat)
    router/router.js
    styles/main.css
    ces/{layouts,views}   ce-student-layout + vues par étape
    subs/{forms,nav,chat} cartes form (avec modales), navigation, chat
tests/
  inscription.spec.js     28 tests E2E
  coverage-fixture.js
```
