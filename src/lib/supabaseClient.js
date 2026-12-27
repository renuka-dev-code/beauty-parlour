import { createClient } from '@supabase/supabase-js';

const PLACEHOLDER_PREFIX = 'your_supabase_';

let cachedClient = null;

function getSupabaseConfig() {
  const url = (import.meta.env.VITE_SUPABASE_URL || '').trim();
  const anonKey = (import.meta.env.VITE_SUPABASE_ANON_KEY || '').trim();

  const isMissing =
    !url ||
    !anonKey ||
    url.startsWith(PLACEHOLDER_PREFIX) ||
    anonKey.startsWith(PLACEHOLDER_PREFIX);

  if (isMissing) {
    throw new Error(
      'Supabase is not configured yet. Please add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to your .env file and restart the dev server.'
    );
  }

  return { url, anonKey };
}

export function getSupabaseClient() {
  if (cachedClient) return cachedClient;
  const { url, anonKey } = getSupabaseConfig();
  cachedClient = createClient(url, anonKey);
  return cachedClient;
}
