-- 0001_dossiers.sql
-- Table centrale des dossiers d'inscription, partagée par l'app étudiant
-- (création/maj du dossier) et le back-office scolarité (traitement).

create extension if not exists "pgcrypto";

create table if not exists public.dossiers (
  id                uuid primary key default gen_random_uuid(),
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now(),

  -- Références administratives
  agresso           text,
  oscar             text,
  numero_etudiant   text,

  -- Identité
  nom               text not null,
  prenom            text,
  date_naissance    text,
  lieu_naissance    text,

  -- Coordonnées
  email_personnel   text,
  email_esiea       text,
  telephone         text,
  adresse           text,
  code_postal       text,
  ville             text,
  pays              text default 'FR',

  -- Inscription
  campus            text,
  programme_source  text,
  programme_cible   text,
  specialite        text,
  statut            text not null default 'en_attente'
                      check (statut in ('en_attente','valide','refuse','exclu','en_cours','complet')),
  etape             integer default 1,
  etape_total       integer default 8,

  -- Finances
  a_paye            numeric default 0,
  total_payer       numeric default 0,
  boursier_crous    boolean default false,
  montant_bourse    numeric default 0,

  -- Indicateurs de filtres avancés
  blocage_admin           boolean default false,
  blocage_cursus          boolean default false,
  blocage_fin             boolean default false,
  blocage_apprentissage   boolean default false,
  attente_scolarite       boolean default false,
  attente_lancement       boolean default false,
  attente_visa            boolean default false,
  demissionnaire          boolean default false,
  a_bac                   boolean default true,
  a_visa                  boolean default true,

  -- Données structurées
  documents_liste   jsonb not null default '{"enAttente":[],"valide":[],"refuse":[]}'::jsonb,
  responsables      jsonb not null default '[]'::jsonb
);

-- Mise à jour automatique de updated_at
create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_dossiers_updated_at on public.dossiers;
create trigger trg_dossiers_updated_at
  before update on public.dossiers
  for each row execute function public.set_updated_at();

create index if not exists idx_dossiers_statut on public.dossiers (statut);
create index if not exists idx_dossiers_campus on public.dossiers (campus);
create index if not exists idx_dossiers_nom    on public.dossiers (lower(nom));

-- Accès : lecture/écriture pour anon + authenticated (déploiement local de dev)
alter table public.dossiers enable row level security;

create policy "dossiers_select" on public.dossiers for select to anon, authenticated using (true);
create policy "dossiers_insert" on public.dossiers for insert to anon, authenticated with check (true);
create policy "dossiers_update" on public.dossiers for update to anon, authenticated using (true) with check (true);
create policy "dossiers_delete" on public.dossiers for delete to anon, authenticated using (true);
