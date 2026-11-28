import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { supabase, isSupabaseConfigured } from '../services/supabaseClient';

export const AdminAuthContext = createContext();

// Old fake-login session from earlier versions: remove it if it is still stored
const OLD_ADMIN_STORAGE_KEY = 'kathir_angadi_admin_session';

// Checks the database: is this logged-in user listed in the admin_users table?
// (The database itself enforces this too, so hiding pages is not the only protection.)
const checkIsAdmin = async (user) => {
  if (!user || !supabase) return false;
  const { data, error } = await supabase
    .from('admin_users')
    .select('user_id')
    .eq('user_id', user.id)
    .maybeSingle();
  if (error) {
    console.warn('Admin check failed:', error.message);
    return false;
  }
  return Boolean(data);
};

export const AdminAuthProvider = ({ children }) => {
  const [adminUser, setAdminUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [authError, setAuthError] = useState('');

  const applySession = useCallback(async (session) => {
    const user = session?.user;
    if (!user) {
      setAdminUser(null);
      return false;
    }
    const isAdmin = await checkIsAdmin(user);
    if (isAdmin) {
      setAdminUser({
        id: user.id,
        email: user.email,
        name: 'Store Owner',
        role: 'Administrator',
      });
    } else {
      setAdminUser(null);
    }
    return isAdmin;
  }, []);

  useEffect(() => {
    try {
      localStorage.removeItem(OLD_ADMIN_STORAGE_KEY);
    } catch {
      /* ignore */
    }

    if (!isSupabaseConfigured() || !supabase) {
      setAuthLoading(false);
      return;
    }

    let active = true;

    supabase.auth.getSession().then(async ({ data }) => {
      await applySession(data?.session);
      if (active) setAuthLoading(false);
    });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      // run outside the callback to avoid auth deadlocks
      setTimeout(() => {
        if (active) applySession(session);
      }, 0);
    });

    return () => {
      active = false;
      listener?.subscription?.unsubscribe();
    };
  }, [applySession]);

  const login = async (email, password) => {
    setAuthError('');
    const cleanEmail = (email || '').trim().toLowerCase();
    const cleanPass = password || '';

    if (!cleanEmail || !cleanPass) {
      setAuthError('Please enter both email and password.');
      return false;
    }
    if (!isSupabaseConfigured() || !supabase) {
      setAuthError('Supabase is not configured. Check your .env file.');
      return false;
    }

    const { data, error } = await supabase.auth.signInWithPassword({
      email: cleanEmail,
      password: cleanPass,
    });
    if (error) {
      setAuthError('Invalid email or password.');
      return false;
    }

    const isAdmin = await applySession(data.session);
    if (!isAdmin) {
      await supabase.auth.signOut();
      setAuthError('This account does not have admin access.');
      return false;
    }
    return true;
  };

  const logout = async () => {
    setAuthError('');
    setAdminUser(null);
    if (supabase) await supabase.auth.signOut();
  };

  return (
    <AdminAuthContext.Provider
      value={{
        adminUser,
        isAuthenticated: !!adminUser,
        authLoading,
        login,
        logout,
        authError,
        setAuthError,
      }}
    >
      {children}
    </AdminAuthContext.Provider>
  );
};

export const useAdminAuth = () => {
  const context = useContext(AdminAuthContext);
  if (!context) {
    return {
      adminUser: null,
      isAuthenticated: false,
      authLoading: false,
      login: async () => false,
      logout: async () => {},
      authError: '',
      setAuthError: () => {},
    };
  }
  return context;
};
