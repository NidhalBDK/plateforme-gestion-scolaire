-- 0002_messages.sql
-- Messagerie temps réel entre l'étudiant et l'administration scolarité.
-- Reliée à un dossier via dossier_id ; diffusée en direct via Supabase Realtime.

create table if not exists public.messages (
  id          uuid primary key default gen_random_uuid(),
  dossier_id  text not null,
  role        text not null check (role in ('etudiant','admin')),
  message     text not null,
  created_at  timestamptz not null default now()
);

create index if not exists idx_messages_dossier on public.messages (dossier_id, created_at);

-- Accès : lecture/écriture pour anon + authenticated
alter table public.messages enable row level security;

create policy "messages_select" on public.messages for select to anon, authenticated using (true);
create policy "messages_insert" on public.messages for insert to anon, authenticated with check (true);

-- Realtime : REPLICA IDENTITY FULL + ajout à la publication pour diffuser les INSERT
alter table public.messages replica identity full;
alter publication supabase_realtime add table public.messages;
