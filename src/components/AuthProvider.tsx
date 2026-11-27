'use client';

import type { User } from '@supabase/supabase-js';
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { isConfigured, supabase } from '@/lib/supabase';

type Auth = { user: User | null; ready: boolean };

const AuthContext = createContext<Auth>({ user: null, ready: false });
export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [auth, setAuth] = useState<Auth>({ user: null, ready: false });

  useEffect(() => {
    if (!isConfigured) {
      setAuth({ user: null, ready: true });
      return;
    }
    const { data } = supabase().auth.onAuthStateChange((_event, session) => {
      setAuth({ user: session?.user ?? null, ready: true });
    });
    return () => data.subscription.unsubscribe();
  }, []);

  return <AuthContext.Provider value={auth}>{children}</AuthContext.Provider>;
}
