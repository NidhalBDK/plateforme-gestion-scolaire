// src/api/supabase.js
// Client Supabase partagé dans toute l'application.
// Les clés sont lues depuis .env.local via import.meta.env (Vite)
// pour ne jamais exposer de secrets dans le code source committé.
import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL  = import.meta.env.VITE_SUPABASE_URL;
const SUPABASE_ANON = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!SUPABASE_URL || !SUPABASE_ANON) {
  console.error('[api/supabase] Variables manquantes dans .env.local');
}

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON);
