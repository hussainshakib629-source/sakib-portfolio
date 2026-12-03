/**
 * Official Supabase Client Initialization (@supabase/supabase-js v2)
 */
import { APP_CONFIG, isSupabaseConfigured } from './config.js';

let clientInstance = null;
let loadPromise = null;

async function loadCreateClient() {
  if (typeof window !== 'undefined' && window.supabase?.createClient) {
    return window.supabase.createClient;
  }
  const mod = await import('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm');
  return mod.createClient;
}

export async function getSupabase() {
  if (!isSupabaseConfigured()) {
    return null;
  }
  if (clientInstance) {
    return clientInstance;
  }
  if (!loadPromise) {
    loadPromise = loadCreateClient().then((createClient) => {
      clientInstance = createClient(APP_CONFIG.SUPABASE_URL, APP_CONFIG.SUPABASE_ANON_KEY, {
        auth: {
          persistSession: true,
          autoRefreshToken: true,
          detectSessionInUrl: true
        }
      });
      return clientInstance;
    });
  }
  return loadPromise;
}
