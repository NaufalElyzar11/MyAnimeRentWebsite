'use client';

import { useCallback, useEffect, useState } from 'react';
import { ApiError } from './supabase';

type State<T> = { data?: T; error?: ApiError; loading: boolean };

/** Memuat data dengan state loading / error / data. Balasan lama diabaikan bila key berganti. */
export function useLoad<T>(load: () => Promise<T>, key: string) {
  const [state, setState] = useState<State<T> & { key: string }>({ loading: true, key });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    // Muat ulang pada key yang sama mempertahankan data lama agar layar tidak berkedip.
    setState((s) => ({ data: s.key === key ? s.data : undefined, loading: true, key }));
    new Promise<T>((resolve) => resolve(load())).then(
      (data) => active && setState({ data, loading: false, key }),
      (e) => {
        if (!active) return;
        const error = e instanceof ApiError ? e : new ApiError('TEMPORARILY_UNAVAILABLE', 'Server belum bisa dihubungi.');
        setState({ error, loading: false, key });
      },
    );
    return () => {
      active = false;
    };
    // `load` dibuat ulang tiap render; identitas permintaan ditentukan oleh `key`.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, attempt]);

  const current: State<T> = state.key === key ? state : { loading: true };
  const reload = useCallback(() => setAttempt((n) => n + 1), []);
  return { ...current, reload };
}
