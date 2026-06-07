# ESIEA — Inscription Étudiante (frontend-Etudiant)

Application web d'inscription en ligne — parcours étudiant en 6 étapes.
Architecture Components-Stores-Routes : Custom Elements + MobX + routeur hash.

## Stack
- Vanilla JS, Custom Elements, lit-html, MobX (State/Computed/Action)
- CSS classes Quasar, sans pré/post-processeur
- Supabase local Docker — table `dossiers` partagée avec le back-office
- Localbase (IndexedDB) pour la persistance offline ; documents en base64
- Vite + Playwright + Istanbul/NYC

## Démarrer
1. `npx supabase start` + `npx supabase db reset` (Docker requis)
2. Renseigner `.env.local` avec les clés de `npx supabase status`
3. `npm install` puis `npm run dev` → http://localhost:3000

## Tests & couverture
npm run test            # 28 tests Playwright
npm run test:coverage   # avec instrumentation Istanbul
npm run coverage:report # rapport HTML dans coverage-report/

## Parcours (6 étapes)
1. Admission → 2. Coordonnées → 3. Responsables financiers
→ 4. Documents → 5. Bourse + chat → 6. Confirmation

## Structure
src/
api/supabase.js
front/
store/store.js
router/router.js
styles/main.css
ces/{layouts,views}
subs/{forms,nav,chat}
tests/
inscription.spec.js
coverage-fixture.js