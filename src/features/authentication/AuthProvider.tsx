import { useEffect, useState, type ReactNode } from 'react';
import { supabase } from '../../lib/supabase';
import { AuthContext, type AuthState } from './authContext';
import { loadUser } from './authService';

export function AuthProvider({ children }: { children: ReactNode }) {
  // undefined: still checking saved JWT claims. null: signed out.
  const [authID, setAuthID] = useState<string | null | undefined>(undefined);
  const [profile, setProfile] = useState<(AuthState & { authID: string }) | null>(null);

  useEffect(() => {
    let active = true;

    const syncClaims = async () => {
      const { data } = await supabase.auth.getClaims();
      if (!active) return;
      const sub = typeof data?.claims?.sub === 'string' ? data.claims.sub : null;
      setAuthID(sub);
    };

    void syncClaims();

    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!active) return;
      setAuthID(session?.user?.id ?? null);
    });

    return () => {
      active = false;
      data.subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (!authID) return;
    let active = true;

    loadUser(authID).then(
      (user) => {
        if (!active) return;
        const error = user ? null : 'This account profile is not set up yet.';
        setProfile({ authID, user, loading: false, error });
      },
      (err: Error) => {
        if (active) {
          setProfile({ authID, user: null, loading: false, error: err.message });
        }
      },
    );

    return () => {
      active = false;
    };
  }, [authID]);

  let state: AuthState = { user: null, loading: authID !== null, error: null };
  if (authID && profile?.authID === authID) state = profile;

  return <AuthContext.Provider value={state}>{children}</AuthContext.Provider>;
}
