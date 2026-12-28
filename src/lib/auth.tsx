import type { Session } from '@supabase/supabase-js';
import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';

import { supabase } from './supabase';

export type Profile = {
  id: string;
  nickname: string | null;
  title_code: string | null;
};

type AuthState = {
  /** 還在讀取登入狀態或個人資料 */
  loading: boolean;
  session: Session | null;
  profile: Profile | null;
  /** 個人資料讀取失敗時的訊息 */
  profileError: string | null;
  refreshProfile: () => Promise<void>;
  signOut: () => Promise<void>;
};

const AuthContext = createContext<AuthState | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [sessionLoaded, setSessionLoaded] = useState(false);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [profileLoaded, setProfileLoaded] = useState(false);
  const [profileError, setProfileError] = useState<string | null>(null);

  const userId = session?.user.id ?? null;

  // 讀取並監聽登入狀態
  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setSessionLoaded(true);
    });
    const { data } = supabase.auth.onAuthStateChange((_event, newSession) => {
      setSession(newSession);
    });
    return () => data.subscription.unsubscribe();
  }, []);

  const loadProfile = useCallback(async (id: string) => {
    const { data, error } = await supabase
      .from('profiles')
      .select('id, nickname, title_code')
      .eq('id', id)
      .maybeSingle();
    if (error) {
      // 不印出錯誤細節，避免 log 裡出現個資（CLAUDE.md 第 5 節）
      setProfileError('讀取個人資料失敗，請檢查網路後再試一次');
      setProfile(null);
    } else {
      setProfileError(null);
      setProfile(data);
    }
    setProfileLoaded(true);
  }, []);

  // 登入的人換了，就重新讀個人資料
  useEffect(() => {
    if (!userId) {
      setProfile(null);
      setProfileError(null);
      setProfileLoaded(true);
      return;
    }
    setProfileLoaded(false);
    loadProfile(userId);
  }, [userId, loadProfile]);

  const refreshProfile = useCallback(async () => {
    if (userId) await loadProfile(userId);
  }, [userId, loadProfile]);

  const signOut = useCallback(async () => {
    await supabase.auth.signOut();
  }, []);

  const value: AuthState = {
    loading: !sessionLoaded || !profileLoaded,
    session,
    profile,
    profileError,
    refreshProfile,
    signOut,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthState {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth 必須放在 AuthProvider 裡面使用');
  return ctx;
}
