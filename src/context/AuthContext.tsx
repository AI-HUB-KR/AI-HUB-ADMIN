import { createContext, useContext, useState, useEffect, useCallback, type ReactNode } from 'react';
import { getMe } from '../api/auth.api';
import { getAdminUsers } from '../api/admin.api';
import axios from 'axios';

interface AuthState {
  isAuthenticated: boolean;
  isAdmin: boolean;
  username: string | null;
  profileImageUrl: string | null;
  loading: boolean;
}

interface AuthContextValue extends AuthState {
  setAuthState: (state: AuthState) => void;
  checkAuth: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [authState, setAuthState] = useState<AuthState>({
    isAuthenticated: false,
    isAdmin: false,
    username: null,
    profileImageUrl: null,
    loading: true,
  });

  const checkAuth = useCallback(async () => {
    if (window.location.pathname.startsWith('/login')) {
      setAuthState((prev) => ({ ...prev, loading: false }));
      return;
    }

    setAuthState((prev) => ({ ...prev, loading: true }));
    try {
      const me = await getMe();
      const username: string = me.username ?? '관리자';
      const profileImageUrl = me.profileImageUrl ?? null;

      // Check admin by calling admin endpoint
      try {
        await getAdminUsers();
        setAuthState({ isAuthenticated: true, isAdmin: true, username, profileImageUrl, loading: false });
      } catch (adminError) {
        if (axios.isAxiosError(adminError) && adminError.response?.status === 403) {
          setAuthState({ isAuthenticated: true, isAdmin: false, username, profileImageUrl, loading: false });
        } else {
          setAuthState({ isAuthenticated: true, isAdmin: false, username, profileImageUrl, loading: false });
        }
      }
    } catch {
      setAuthState({ isAuthenticated: false, isAdmin: false, username: null, profileImageUrl: null, loading: false });
    }
  }, []);

  useEffect(() => {
    void checkAuth();
  }, [checkAuth]);

  return (
    <AuthContext.Provider value={{ ...authState, setAuthState, checkAuth }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
