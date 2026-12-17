'use client';

import type { User } from '@supabase/supabase-js';
import { useRouter } from 'next/navigation';
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { isConfigured, supabase } from '@/lib/supabase';

type Auth = { user: User | null; ready: boolean };

const AuthContext = createContext<Auth>({ user: null, ready: false });
export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [auth, setAuth] = useState<Auth>({ user: null, ready: false });
  const router = useRouter();

  useEffect(() => {
    if (!isConfigured) {
      setAuth({ user: null, ready: true });
      return;
    }
    const { data } = supabase().auth.onAuthStateChange((event, session) => {
      setAuth({ user: session?.user ?? null, ready: true });
      // Tautan di email reset yang mendarat di halaman lain tetap berakhir di formulir kata sandi baru.
      if (event === 'PASSWORD_RECOVERY' && !window.location.pathname.startsWith('/akun/atur-ulang')) {
        router.replace('/akun/atur-ulang/');
      }
    });
    return () => data.subscription.unsubscribe();
  }, [router]);

  return <AuthContext.Provider value={auth}>{children}</AuthContext.Provider>;
}
