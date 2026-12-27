import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { getPublicConfig } from './env';

let cachedClient: SupabaseClient | null = null;

/**
 * Returns the live Supabase browser client when VITE_SUPABASE_URL and
 * VITE_SUPABASE_PUBLISHABLE_KEY are configured. Never uses service_role key.
 * Returns null in DEMO MODE.
 */
export function getSupabaseClient(): SupabaseClient | null {
  const config = getPublicConfig();
  if (!config.isLiveConfigured) {
    return null;
  }
  if (!cachedClient) {
    cachedClient = createClient(config.supabaseUrl, config.supabasePublishableKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    });
  }
  return cachedClient;
}

export function isDemoMode(): boolean {
  return !getPublicConfig().isLiveConfigured;
}
