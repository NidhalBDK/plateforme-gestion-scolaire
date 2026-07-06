# ESIEA — Plateforme d'inscription (Web Application Development)

Projet réalisé dans le cadre du cours *Web Application Development* (ESIEA, 2026).
Application de gestion des inscriptions scolaires en 2 frontends partageant un backend Supabase local (Docker) :
- `frontend-Etudiant` — parcours d'inscription étudiant (6 étapes)
- `frontend-scolarite` — back-office de traitement des dossiers
- `supabase/` — schéma, migrations et configuration du backend local

## Stack technique
- **Frontend** : Vite + JavaScript, PWA (service worker, mode hors-ligne cache-first)
- **Backend** : Supabase (PostgreSQL, Auth, Realtime, Storage) en local via Docker
- **Tests** : Playwright (e2e + couverture instrumentée, rapports HTML)

## Équipe
- Massiani Louis-Paul
- Frers Benoit
- Boudokhane Nidhal
- Mouafo Nzokou Touré Nader

### Ma contribution (Boudokhane Nidhal)
- Sprint 2 : chat temps réel fullstack (Realtime Supabase) et restructuration du projet
- Sprint 3 : mise en place de la PWA (structure, service worker, mode hors-ligne) sur les deux frontends
- Mise en place des rapports de couverture de tests (Playwright + instrumentation)
- Adaptation finale du workflow (scripts, e2e, configuration des ports) et version finale du projet

## Prérequis
- Docker Desktop démarré
- Node.js + npm

## 1. Backend Supabase local
```bash
npx supabase start
npx supabase db reset        # applique migrations/ + seed.sql
```
Récupère les clés affichées (`npx supabase status`).

## 2. Variables d'environnement
Dans chaque frontend, créer `.env.local` :
```
VITE_SUPABASE_URL=http://127.0.0.1:54321
VITE_SUPABASE_ANON_KEY=<clé publishable de supabase status>
SUPABASE_SERVICE_ROLE_KEY=<clé secret de supabase status>
```

## 3. Lancer les frontends
```bash
cd frontend-Etudiant   && npm install && npm run dev   # http://localhost:3000
cd frontend-scolarite  && npm install && npm run dev   # http://localhost:3001
```

## Tests + couverture
```bash
npm run test            # Playwright
npm run test:coverage   # avec instrumentation
npm run coverage:report # rapport HTML dans coverage-report/
```

## Backend (supabase/migrations)
- `0001_dossiers.sql`  — table des dossiers (partagée étudiant/scolarité) + RLS
- `0002_messages.sql`  — chat temps réel (Realtime activé)
- `0003_storage.sql`   — bucket de stockage des documents
- `seed.sql`           — jeu de démonstration
