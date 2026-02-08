/**
 * AuthProvider + useAuth. Email OTP (6-digit) flow; session persisted via SecureStore.
 */

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import { Session, User } from "@supabase/supabase-js";
import { supabase } from "@/lib/supabase";
import { deleteAccount as deleteAccountRepo } from "@/features/auth/repo";

interface AuthState {
  session: Session | null;
  user: User | null;
  isLoading: boolean;
  signOut: () => Promise<void>;
  deleteAccount: () => Promise<{ error: { message: string } | null }>;
}

const AuthContext = createContext<AuthState | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session: s } }) => {
      setSession(s);
      setIsLoading(false);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_e, s) => {
      setSession(s);
    });
    return () => subscription.unsubscribe();
  }, []);

  const signOut = useCallback(async () => {
    try {
      await supabase.auth.signOut();
    } catch {
      // Server may return 401 Invalid JWT if the session is already expired; still clear local state so the user can reach sign-in.
      setSession(null);
    }
  }, []);

  const deleteAccount = useCallback(async () => {
    const uid = session?.user?.id;
    if (!uid) return { error: { message: "Not signed in" } };
    return deleteAccountRepo(uid);
  }, [session?.user?.id]);

  const value: AuthState = {
    session,
    user: session?.user ?? null,
    isLoading,
    signOut,
    deleteAccount,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthState {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
