/**
 * RouteWise AI - Supabase Client Configuration
 * Initializes and exports a singleton Supabase client instance.
 *
 * Validates environment configuration and ensures that missing credentials
 * fail fast with clear, actionable errors when authentication is used,
 * avoiding silent failures or requests to untrusted placeholder endpoints.
 */
import { createClient } from '@supabase/supabase-js';

const supabaseUrl =
  (typeof import.meta !== 'undefined' && import.meta.env?.VITE_SUPABASE_URL) ||
  (typeof process !== 'undefined' && process.env?.VITE_SUPABASE_URL) ||
  '';
const supabasePublishableKey =
  (typeof import.meta !== 'undefined' && import.meta.env?.VITE_SUPABASE_PUBLISHABLE_KEY) ||
  (typeof process !== 'undefined' && process.env?.VITE_SUPABASE_PUBLISHABLE_KEY) ||
  '';

export const isConfigured = Boolean(
  supabaseUrl &&
  supabasePublishableKey &&
  supabaseUrl.trim().length > 0 &&
  supabasePublishableKey.trim().length > 0
);

if (!isConfigured) {
  console.warn(
    '[SupabaseClient] Warning: VITE_SUPABASE_URL or VITE_SUPABASE_PUBLISHABLE_KEY is not defined. ' +
    'Authentication features will throw an error until these variables are provided in frontend/.env.'
  );
}

/**
 * Creates a defensive proxy that throws an actionable configuration error
 * when any authentication or database operation is invoked without valid credentials.
 */
function createUnconfiguredHandler() {
  const errorMessage =
    '[SupabaseClient] Missing Supabase configuration: VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY ' +
    'must be properly defined in your frontend/.env file before using authentication.';

  const throwConfigError = () => {
    throw new Error(errorMessage);
  };

  const authProxy = new Proxy({}, {
    get: () => throwConfigError,
  });

  return new Proxy({}, {
    get: (_target, prop) => {
      if (prop === 'auth') {
        return authProxy;
      }
      return throwConfigError;
    },
  });
}

export const supabase = isConfigured
  ? createClient(supabaseUrl, supabasePublishableKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    })
  : createUnconfiguredHandler();

export default supabase;
