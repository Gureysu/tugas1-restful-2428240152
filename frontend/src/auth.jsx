import { useCallback, useEffect, useState } from 'react';
import { api, ApiError, setOnUnauthorized, tokenStore } from './api.js';
import AuthContext from './authContext.js';

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [authError, setAuthError] = useState(null);

  const logout = useCallback(() => {
    let storageError = null;
    try {
      tokenStore.clear();
    } catch (error) {
      storageError = error;
    }
    setUser(null);
    setAuthError(storageError);
  }, []);

  const loadProfile = useCallback(async () => {
    if (!tokenStore.get()) {
      setUser(null);
      setAuthError(null);
      return null;
    }

    const profile = await api('/auth/me');
    setUser(profile);
    setAuthError(null);
    return profile;
  }, []);

  const refreshProfile = useCallback(async () => {
    setLoading(true);
    setAuthError(null);
    try {
      await loadProfile();
    } catch (error) {
      if (error.status !== 401) setAuthError(error);
    } finally {
      setLoading(false);
    }
  }, [loadProfile]);

  useEffect(() => {
    let active = true;
    setOnUnauthorized(logout);

    const restoreSession = async () => {
      try {
        await loadProfile();
      } catch (error) {
        if (active && error.status !== 401) setAuthError(error);
      } finally {
        if (active) setLoading(false);
      }
    };

    void restoreSession();
    return () => {
      active = false;
      setOnUnauthorized(null);
    };
  }, [loadProfile, logout]);

  const login = async (username, password) => {
    setAuthError(null);
    const result = await api('/auth/login', {
      method: 'POST',
      body: { username, password },
    });
    if (typeof result?.token !== 'string' || !result.token) {
      throw new ApiError(502, 'Respons login tidak berisi token.');
    }
    tokenStore.set(result.token);
    await loadProfile();
  };

  const register = async (username, password) => {
    await api('/auth/register', {
      method: 'POST',
      body: { username, password },
    });
    await login(username, password);
  };

  const punyaRole = (...roles) => Boolean(user && roles.includes(user.role));

  return (
    <AuthContext.Provider
      value={{ user, loading, authError, login, register, logout, punyaRole, refreshProfile }}
    >
      {children}
    </AuthContext.Provider>
  );
}
