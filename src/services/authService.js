/**
 * Authentication Service (Phase 2: Real Supabase Auth + Demo Fallback)
 *
 * Uses `supabase.auth` (`signInWithPassword`, `signUp`, `resetPasswordForEmail`,
 * `signOut`) and hydrates role/location details from `public.profiles` and
 * `public.worker_profiles`.
 */
import { DEMO_ACCOUNTS } from '../data/users';
import { getSupabaseClient, isSupabaseConfigured } from '../lib/supabase';

export function isMissingSchemaError(error) {
  if (!error) return false;
  const code = String(error.code || '');
  const msg = String(error.message || '').toLowerCase();
  return (
    code === 'PGRST205' ||
    code === '42P01' ||
    msg.includes('schema cache') ||
    msg.includes('does not exist')
  );
}

function buildFallbackUser(authUser) {
  const meta = authUser?.user_metadata || {};
  const safeRole = meta.role === 'worker' ? 'worker' : 'customer';
  return {
    id: authUser.id,
    userId: authUser.id,
    workerId: safeRole === 'worker' ? authUser.id : undefined,
    name: meta.name || authUser.email?.split('@')[0] || 'WorkBridge User',
    email: authUser.email || '',
    phone: meta.phone || '',
    role: safeRole,
    state: meta.state || 'Maharashtra',
    district: meta.district || '',
    city: meta.city || '',
    village: meta.village || '',
    address: meta.address || '',
    avatarUrl: '',
    isDemo: false,
  };
}

export const authService = {
  /**
   * Loads a user's `profiles` (and `worker_profiles` if worker) row from Supabase.
   */
  async hydrateSupabaseUser(authUser) {
    if (!authUser || !isSupabaseConfigured) {
      return { user: null, schemaReady: false, suspended: false };
    }

    const supabase = getSupabaseClient();
    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', authUser.id)
      .maybeSingle();

    if (profileError) {
      if (isMissingSchemaError(profileError)) {
        return {
          user: buildFallbackUser(authUser),
          schemaReady: false,
          suspended: false,
        };
      }
      throw new Error(profileError.message || 'Unable to load user profile.');
    }

    if (!profile) {
      return {
        user: buildFallbackUser(authUser),
        schemaReady: true,
        suspended: false,
      };
    }

    if (profile.suspended) {
      return { user: null, schemaReady: true, suspended: true };
    }

    let workerProfileId;
    if (profile.role === 'worker') {
      const { data: wp } = await supabase
        .from('worker_profiles')
        .select('id')
        .eq('user_id', authUser.id)
        .maybeSingle();
      workerProfileId = wp?.id;
    }

    return {
      schemaReady: true,
      suspended: false,
      user: {
        id: profile.id,
        userId: profile.id,
        workerId: workerProfileId,
        name: profile.name,
        email: profile.email || authUser.email || '',
        phone: profile.phone || '',
        role: profile.role,
        state: profile.state || 'Maharashtra',
        district: profile.district || '',
        city: profile.city || '',
        village: profile.village || '',
        address: profile.address || '',
        avatarUrl: profile.avatar_url || '',
        isDemo: false,
      },
    };
  },

  /**
   * Customer / Worker sign-in via Supabase Auth.
   * Blocks admin accounts here so Admins use the dedicated Admin Login page.
   */
  async loginUser({ email, password }) {
    const normalized = String(email || '').trim().toLowerCase();
    if (!normalized || !password) {
      return { success: false, error: 'Please enter both email and password.' };
    }

    try {
      const supabase = getSupabaseClient();
      const { data, error } = await supabase.auth.signInWithPassword({
        email: normalized,
        password,
      });

      if (error) {
        return { success: false, error: error.message };
      }

      const hydrated = await this.hydrateSupabaseUser(data.user);
      if (hydrated.suspended) {
        await supabase.auth.signOut();
        return {
          success: false,
          error: 'This account has been suspended by an Administrator.',
        };
      }

      if (hydrated.user?.role === 'admin') {
        await supabase.auth.signOut();
        return {
          success: false,
          error: 'Administrators must sign in through the dedicated Admin Login page.',
        };
      }

      return {
        success: true,
        user: hydrated.user,
        schemaReady: hydrated.schemaReady,
      };
    } catch (err) {
      return {
        success: false,
        error: err instanceof Error ? err.message : 'Unable to sign in.',
      };
    }
  },

  /**
   * Dedicated Admin sign-in via Supabase Auth (verifies `profiles.role === 'admin'`).
   */
  async loginAdmin({ email, password }) {
    const normalized = String(email || '').trim().toLowerCase();
    if (!normalized || !password) {
      return { success: false, error: 'Admin email and password are required.' };
    }

    try {
      const supabase = getSupabaseClient();
      const { data, error } = await supabase.auth.signInWithPassword({
        email: normalized,
        password,
      });

      if (error) {
        return { success: false, error: error.message };
      }

      const hydrated = await this.hydrateSupabaseUser(data.user);
      if (hydrated.suspended) {
        await supabase.auth.signOut();
        return { success: false, error: 'This admin account is currently suspended.' };
      }

      if (!hydrated.schemaReady) {
        await supabase.auth.signOut();
        return {
          success: false,
          error:
            'Database tables are not created yet. Run the SQL scripts in supabase/ inside your Supabase SQL Editor first.',
        };
      }

      if (hydrated.user?.role !== 'admin') {
        await supabase.auth.signOut();
        return {
          success: false,
          error: 'This account does not have Administrator privileges.',
        };
      }

      return { success: true, user: hydrated.user };
    } catch (err) {
      return {
        success: false,
        error: err instanceof Error ? err.message : 'Unable to sign in to Admin console.',
      };
    }
  },

  /**
   * Customer or Worker registration via Supabase Auth.
   * Database trigger `handle_new_user()` creates `profiles` and `worker_profiles`.
   */
  async registerUser(payload) {
    const {
      name,
      email,
      phone,
      password,
      role,
      state,
      district,
      city,
      village,
      profession,
    } = payload;

    const safeRole = role === 'worker' ? 'worker' : 'customer';

    try {
      const supabase = getSupabaseClient();
      const { data, error } = await supabase.auth.signUp({
        email: email.trim().toLowerCase(),
        password,
        options: {
          emailRedirectTo: `${window.location.origin}/login`,
          data: {
            role: safeRole,
            name: name.trim(),
            phone: phone.trim(),
            state: state || 'Maharashtra',
            district: district || 'Pune',
            city: city || 'Baramati',
            village: village || '',
            profession: safeRole === 'worker' ? profession || 'Electrician' : undefined,
          },
        },
      });

      if (error) {
        return { success: false, error: error.message };
      }

      if (!data.session) {
        return {
          success: true,
          requiresEmailConfirmation: true,
          user: null,
          message:
            'Account created! Please check your email inbox and confirm your email address before signing in.',
        };
      }

      const hydrated = await this.hydrateSupabaseUser(data.user);
      return {
        success: true,
        requiresEmailConfirmation: false,
        user: hydrated.user,
        schemaReady: hydrated.schemaReady,
      };
    } catch (err) {
      return {
        success: false,
        error: err instanceof Error ? err.message : 'Unable to create account.',
      };
    }
  },

  async logoutUser() {
    if (!isSupabaseConfigured) return;
    const supabase = getSupabaseClient();
    await supabase.auth.signOut();
  },

  async requestPasswordReset(email) {
    const normalized = String(email || '').trim().toLowerCase();
    if (!normalized) {
      return { success: false, error: 'Please enter your email address.' };
    }

    try {
      const supabase = getSupabaseClient();
      const { error } = await supabase.auth.resetPasswordForEmail(normalized, {
        redirectTo: `${window.location.origin}/login`,
      });
      if (error) {
        return { success: false, error: error.message };
      }
      return {
        success: true,
        message: `Password reset email sent to ${normalized}. Check your inbox (and spam folder) for the recovery link.`,
      };
    } catch (err) {
      return {
        success: false,
        error: err instanceof Error ? err.message : 'Unable to send password reset email.',
      };
    }
  },

  getDemoAccount(role) {
    const demo = DEMO_ACCOUNTS[role];
    return demo ? { ...demo, isDemo: true } : null;
  },
};
