import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { authService } from '../services/auth.service';
import { getStoredToken, setStoredToken } from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [store, setStore] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  const refreshUser = useCallback(async () => {
    const token = getStoredToken();
    if (!token) {
      setUser(null);
      setStore(null);
      setIsLoading(false);
      return null;
    }

    try {
      const res = await authService.getMe();
      setUser(res.data.user);
      setStore(res.data.store || null);
      return res.data.user;
    } catch {
      setStoredToken('');
      setUser(null);
      setStore(null);
      return null;
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshUser();
    const handleExpired = () => {
      setUser(null);
      setStore(null);
    };
    window.addEventListener('zayda:auth-expired', handleExpired);
    return () => window.removeEventListener('zayda:auth-expired', handleExpired);
  }, [refreshUser]);

  const loginWithGoogle = useCallback(
    async (idToken) => {
      const res = await authService.loginWithGoogle(idToken);
      setStoredToken(res.data.token);
      setUser(res.data.user);
      await refreshUser();
      return res.data.user;
    },
    [refreshUser]
  );

  const loginAsDemoRole = useCallback(async (role) => {
    const res = await authService.loginAsDemoRole(role);
    setStoredToken(res.data.token);
    setUser(res.data.user);
    setStore(res.data.store || null);
    return res.data.user;
  }, []);

  const logout = useCallback(async () => {
    try {
      if (getStoredToken()) {
        await authService.logout();
      }
    } catch {
      // Clear local session regardless of network state
    } finally {
      setStoredToken('');
      setUser(null);
      setStore(null);
      if (window.google?.accounts?.id) {
        window.google.accounts.id.disableAutoSelect();
      }
    }
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        store,
        isAuthenticated: Boolean(user),
        isLoading,
        loginWithGoogle,
        loginAsDemoRole,
        logout,
        refreshUser,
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
