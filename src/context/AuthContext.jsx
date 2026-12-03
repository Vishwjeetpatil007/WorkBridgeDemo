import { useCallback, useContext, useEffect, useState } from 'react';
import { authService } from '../services/authService';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import { AppDataContext, AuthContext } from './contexts';

const DEMO_AUTH_STORAGE_KEY = 'workbridge_demo_auth_v1';

function getStoredDemoUser() {
  try {
    const saved = localStorage.getItem(DEMO_AUTH_STORAGE_KEY);
    if (!saved) return null;
    const parsed = JSON.parse(saved);
    return parsed?.isDemo ? parsed : null;
  } catch {
    return null;
  }
}

/**
 * Authentication Provider (Supabase Auth + Optional Quick Demo Mode).
 * Subscribes to `supabase.auth.onAuthStateChange` and hydrates `profiles`
 * and `worker_profiles` automatically on session restore or sign-in.
 */
export function AuthProvider({ children }) {
  const { syncAuthenticatedUser, showToast } = useContext(AppDataContext);

  const [currentUser, setCurrentUser] = useState(getStoredDemoUser);
  const [authLoading, setAuthLoading] = useState(
    () => isSupabaseConfigured && !getStoredDemoUser()
  );

  // Persist only explicit Demo preview sessions in localStorage;
  // real Supabase sessions are persisted securely by supabase-js.
  useEffect(() => {
    try {
      if (currentUser?.isDemo) {
        localStorage.setItem(DEMO_AUTH_STORAGE_KEY, JSON.stringify(currentUser));
      } else {
        localStorage.removeItem(DEMO_AUTH_STORAGE_KEY);
      }
    } catch {
      // Ignore storage errors
    }
  }, [currentUser]);

  // Sync AppDataContext whenever currentUser changes
  useEffect(() => {
    syncAuthenticatedUser?.(currentUser);
  }, [currentUser, syncAuthenticatedUser]);

  // Hydrate initial Supabase session and subscribe to auth state changes
  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) {
      return undefined;
    }

    let isMounted = true;

    const hydrateFromSession = async (session) => {
      if (!session?.user) {
        if (isMounted) {
          setCurrentUser((prev) => (prev?.isDemo ? prev : null));
          setAuthLoading(false);
        }
        return;
      }

      try {
        const hydrated = await authService.hydrateSupabaseUser(session.user);
        if (!isMounted) return;

        if (hydrated.suspended) {
          await supabase.auth.signOut();
          setCurrentUser(null);
          showToast('Your account is suspended by an Administrator.', 'error');
        } else {
          setCurrentUser(hydrated.user);
        }
      } catch {
        if (isMounted) setCurrentUser(null);
      } finally {
        if (isMounted) setAuthLoading(false);
      }
    };

    supabase.auth.getSession().then(({ data }) => {
      hydrateFromSession(data?.session);
    });

    const { data: authListener } = supabase.auth.onAuthStateChange(
      (event, session) => {
        if (event === 'SIGNED_OUT') {
          if (isMounted) {
            setCurrentUser((prev) => (prev?.isDemo ? prev : null));
            setAuthLoading(false);
          }
          return;
        }
        if (event === 'SIGNED_IN' || event === 'TOKEN_REFRESHED' || event === 'USER_UPDATED') {
          setTimeout(() => {
            hydrateFromSession(session);
          }, 0);
        }
      }
    );

    return () => {
      isMounted = false;
      authListener?.subscription?.unsubscribe();
    };
  }, [showToast]);

  const login = useCallback(
    async (credentials) => {
      const result = await authService.loginUser(credentials);
      if (result.success) {
        localStorage.removeItem(DEMO_AUTH_STORAGE_KEY);
        setCurrentUser(result.user);
        if (!result.schemaReady) {
          showToast(
            'Signed in via Supabase Auth! Run supabase/01_schema.sql in Supabase SQL Editor to enable full profile storage.',
            'info'
          );
        } else {
          showToast(`Welcome back, ${result.user.name}!`, 'success');
        }
      }
      return result;
    },
    [showToast]
  );

  const loginAdmin = useCallback(
    async (credentials) => {
      const result = await authService.loginAdmin(credentials);
      if (result.success) {
        localStorage.removeItem(DEMO_AUTH_STORAGE_KEY);
        setCurrentUser(result.user);
        showToast('Signed in to WorkBridge Admin Console.', 'info');
      }
      return result;
    },
    [showToast]
  );

  const loginAsDemo = useCallback(
    async (role) => {
      if (isSupabaseConfigured && supabase) {
        await supabase.auth.signOut();
      }
      const demo = authService.getDemoAccount(role);
      if (!demo) return null;
      setCurrentUser(demo);
      showToast(`Quick demo preview active: ${demo.name} (${role})`, 'info');
      return demo;
    },
    [showToast]
  );

  const register = useCallback(
    async (payload) => {
      const result = await authService.registerUser(payload);
      if (result.success) {
        if (result.requiresEmailConfirmation) {
          showToast(result.message, 'info');
        } else if (result.user) {
          localStorage.removeItem(DEMO_AUTH_STORAGE_KEY);
          setCurrentUser(result.user);
          showToast('Account created with Supabase Auth! Welcome to WorkBridge.', 'success');
        }
      }
      return result;
    },
    [showToast]
  );

  const updateCurrentUser = useCallback((updates) => {
    setCurrentUser((prev) => (prev ? { ...prev, ...updates } : prev));
  }, []);

  const logout = useCallback(async () => {
    const wasDemo = Boolean(currentUser?.isDemo);
    localStorage.removeItem(DEMO_AUTH_STORAGE_KEY);
    if (!wasDemo) {
      await authService.logoutUser();
    }
    setCurrentUser(null);
    showToast('Signed out of WorkBridge.', 'info');
  }, [currentUser?.isDemo, showToast]);

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        authLoading,
        isAuthenticated: Boolean(currentUser),
        role: currentUser?.role || null,
        login,
        loginAdmin,
        loginAsDemo,
        register,
        logout,
        updateCurrentUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
