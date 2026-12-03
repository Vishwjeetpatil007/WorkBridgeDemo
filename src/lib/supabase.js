import { createClient } from '@supabase/supabase-js';

const rawUrl = import.meta.env.VITE_SUPABASE_URL;
const rawPublishableKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;

const supabaseUrl = typeof rawUrl === 'string' ? rawUrl.trim().replace(/\/+$/, '') : '';
const supabasePublishableKey =
  typeof rawPublishableKey === 'string' ? rawPublishableKey.trim() : '';

/**
 * Validates that required frontend Supabase environment variables are present
 * and look safe for browser usage (without exposing credential values).
 */
export function validateSupabaseConfig(
  url = supabaseUrl,
  publishableKey = supabasePublishableKey
) {
  const missing = [];
  const errors = [];

  if (!url) {
    missing.push('VITE_SUPABASE_URL');
  } else {
    try {
      const parsed = new URL(url);
      if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
        errors.push('VITE_SUPABASE_URL must use http:// or https://.');
      }
    } catch {
      errors.push('VITE_SUPABASE_URL is not a valid URL.');
    }
  }

  if (!publishableKey) {
    missing.push('VITE_SUPABASE_PUBLISHABLE_KEY');
  } else if (publishableKey.startsWith('sb_secret_')) {
    errors.push(
      'VITE_SUPABASE_PUBLISHABLE_KEY appears to be a secret key. Never use secret or service_role keys in frontend code.'
    );
  }

  return {
    isValid: missing.length === 0 && errors.length === 0,
    missing,
    errors,
  };
}

const configStatus = validateSupabaseConfig();

if (!configStatus.isValid && import.meta.env.DEV) {
  const details = [
    configStatus.missing.length
      ? `Missing: ${configStatus.missing.join(', ')}`
      : null,
    ...configStatus.errors,
  ]
    .filter(Boolean)
    .join(' ');
  console.warn(
    `[WorkBridge] Supabase client not initialized. ${details} Check your .env.local file.`
  );
}

/**
 * Reusable Supabase client for Auth, PostgreSQL queries, Storage, and Realtime.
 * Returns null until valid environment variables are configured in .env.local.
 */
export const supabase = configStatus.isValid
  ? createClient(supabaseUrl, supabasePublishableKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
      realtime: {
        params: {
          eventsPerSecond: 10,
        },
      },
    })
  : null;

export const isSupabaseConfigured = Boolean(supabase);

/**
 * Returns the initialized Supabase client or throws a descriptive setup error.
 */
export function getSupabaseClient() {
  if (!supabase) {
    const status = validateSupabaseConfig();
    const reason = [
      status.missing.length ? `Missing ${status.missing.join(', ')}` : null,
      ...status.errors,
    ]
      .filter(Boolean)
      .join(' ');
    throw new Error(
      `Supabase is not configured. ${reason || 'Set VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY in .env.local.'}`
    );
  }
  return supabase;
}

/**
 * Performs a non-destructive API connectivity check without assuming any
 * database tables exist yet and without logging credentials.
 */
export async function verifySupabaseConnection() {
  const status = validateSupabaseConfig();
  if (!status.isValid || !supabase) {
    return {
      ok: false,
      stage: 'configuration',
      message: 'Supabase environment variables are missing or invalid.',
      missing: status.missing,
      errors: status.errors,
    };
  }

  try {
    const { error: sessionError } = await supabase.auth.getSession();
    if (sessionError) {
      return {
        ok: false,
        stage: 'auth-client',
        message: sessionError.message || 'Supabase auth client initialization check failed.',
      };
    }

    const response = await fetch(`${supabaseUrl}/auth/v1/settings`, {
      method: 'GET',
      headers: {
        apikey: supabasePublishableKey,
      },
    });

    if (!response.ok) {
      return {
        ok: false,
        stage: 'api-connectivity',
        httpStatus: response.status,
        message: `Supabase API responded with HTTP ${response.status}. Verify your project URL and publishable key.`,
      };
    }

    return {
      ok: true,
      stage: 'connected',
      httpStatus: response.status,
      message:
        'Connected to Supabase Auth/API endpoint successfully. (Database tables have not been queried or created yet.)',
    };
  } catch (err) {
    return {
      ok: false,
      stage: 'network',
      message:
        err instanceof Error
          ? `Network error while contacting Supabase: ${err.message}`
          : 'Network error while contacting Supabase.',
    };
  }
}
