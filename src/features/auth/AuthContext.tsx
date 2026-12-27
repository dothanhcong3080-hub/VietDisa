import React, { createContext, useContext, useEffect, useState } from 'react';
import { DEMO_PROFILES } from '../../lib/demo-data';
import { getSupabaseClient, isDemoMode } from '../../lib/supabase';
import type { ProfileRow, UserRole } from '../../types/database';
import type { AuthSessionUser } from '../../types/domain';

interface AuthContextValue {
  user: AuthSessionUser | null;
  loading: boolean;
  demoMode: boolean;
  signIn: (email: string, password: string) => Promise<{ ok: boolean; error?: string; role?: UserRole }>;
  signUp: (fullName: string, email: string, password: string) => Promise<{ ok: boolean; error?: string; needsEmailConfirm?: boolean }>;
  resetPassword: (email: string) => Promise<{ ok: boolean; error?: string }>;
  signOut: () => Promise<void>;
  signInDemoRole: (role: UserRole) => void;
  updateLocalProfile: (patch: Partial<Pick<ProfileRow, 'full_name' | 'phone'>>) => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);
const DEMO_SESSION_KEY = 'vietdisa_demo_role';

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const demoMode = isDemoMode();
  const [user, setUser] = useState<AuthSessionUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (demoMode) {
      try {
        const saved = window.sessionStorage.getItem(DEMO_SESSION_KEY) as UserRole | null;
        if (saved && (saved === 'student' || saved === 'instructor' || saved === 'admin')) {
          setUser({
            id: DEMO_PROFILES[saved].id,
            email:
              saved === 'admin'
                ? 'admin@vietdisa.example'
                : saved === 'instructor'
                ? 'giangvien@vietdisa.example'
                : 'minhan@example.vn',
            profile: DEMO_PROFILES[saved],
          });
        }
      } catch {
        // ignore storage errors
      }
      setLoading(false);
      return;
    }

    const supabase = getSupabaseClient();
    if (!supabase) {
      setLoading(false);
      return;
    }

    let mounted = true;
    const loadProfile = async (uid: string, email: string) => {
      const { data } = await supabase
        .from('profiles')
        .select('id, full_name, phone, avatar_url, role, created_at, updated_at')
        .eq('id', uid)
        .single();
      if (!mounted) return;
      if (data) {
        setUser({ id: uid, email, profile: data as ProfileRow });
      } else {
        setUser({
          id: uid,
          email,
          profile: {
            id: uid,
            full_name: email.split('@')[0] || 'Học viên',
            phone: null,
            avatar_url: null,
            role: 'student',
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
          },
        });
      }
      setLoading(false);
    };

    supabase.auth.getSession().then(({ data }) => {
      if (data.session?.user) {
        loadProfile(data.session.user.id, data.session.user.email || '');
      } else {
        setLoading(false);
      }
    });

    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session?.user) {
        loadProfile(session.user.id, session.user.email || '');
      } else {
        setUser(null);
        setLoading(false);
      }
    });

    return () => {
      mounted = false;
      sub.subscription.unsubscribe();
    };
  }, [demoMode]);

  const signInDemoRole = (role: UserRole) => {
    if (!demoMode) return;
    const email =
      role === 'admin'
        ? 'admin@vietdisa.example'
        : role === 'instructor'
        ? 'giangvien@vietdisa.example'
        : 'minhan@example.vn';
    setUser({ id: DEMO_PROFILES[role].id, email, profile: DEMO_PROFILES[role] });
    try {
      window.sessionStorage.setItem(DEMO_SESSION_KEY, role);
    } catch {
      // ignore
    }
  };

  const signIn = async (email: string, password: string) => {
    if (demoMode) {
      return {
        ok: false,
        error:
          'Ứng dụng đang chạy ở Chế độ minh họa (chưa cấu hình Supabase). Vui lòng dùng nút trải nghiệm vai trò bên dưới.',
      };
    }
    const supabase = getSupabaseClient();
    if (!supabase) return { ok: false, error: 'Chưa cấu hình Supabase.' };
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error || !data.user) {
      return { ok: false, error: error?.message || 'Đăng nhập chưa thành công.' };
    }
    const { data: profile } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', data.user.id)
      .single();
    return { ok: true, role: (profile?.role as UserRole) || 'student' };
  };

  const signUp = async (fullName: string, email: string, password: string) => {
    if (demoMode) {
      return {
        ok: false,
        error:
          'Chế độ minh họa không tạo tài khoản thật. Hãy cấu hình Supabase Auth để mở đăng ký.',
      };
    }
    const supabase = getSupabaseClient();
    if (!supabase) return { ok: false, error: 'Chưa cấu hình Supabase.' };
    // Never pass role from client signup form; DB trigger forces 'student'
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { full_name: fullName },
      },
    });
    if (error) {
      return { ok: false, error: error.message };
    }
    return { ok: true, needsEmailConfirm: !data.session };
  };

  const resetPassword = async (email: string) => {
    if (demoMode) {
      return {
        ok: false,
        error: 'Chế độ minh họa không gửi email thật. Vui lòng kết nối Supabase Auth.',
      };
    }
    const supabase = getSupabaseClient();
    if (!supabase) return { ok: false, error: 'Chưa cấu hình Supabase.' };
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/dang-nhap`,
    });
    if (error) return { ok: false, error: error.message };
    return { ok: true };
  };

  const signOut = async () => {
    if (demoMode) {
      setUser(null);
      try {
        window.sessionStorage.removeItem(DEMO_SESSION_KEY);
      } catch {
        // ignore
      }
      return;
    }
    const supabase = getSupabaseClient();
    if (supabase) await supabase.auth.signOut();
    setUser(null);
  };

  const updateLocalProfile = (patch: Partial<Pick<ProfileRow, 'full_name' | 'phone'>>) => {
    setUser((prev) =>
      prev ? { ...prev, profile: { ...prev.profile, ...patch, updated_at: new Date().toISOString() } } : prev
    );
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        demoMode,
        signIn,
        signUp,
        resetPassword,
        signOut,
        signInDemoRole,
        updateLocalProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
