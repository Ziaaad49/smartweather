
import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { addFavorite, fetchFavorites, loginUser, logoutUser, observeAuthState, registerUser, removeFavorite } from '../services/authService';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [initializing, setInitializing] = useState(true);
  const [user, setUser] = useState(null);
  const [favorites, setFavorites] = useState([]);

  useEffect(() => {
    let mounted = true;
    
    // Safety timeout: if auth takes too long to respond, stop spinner
    const safetyTimeout = setTimeout(() => {
      if (mounted) setInitializing(false);
    }, 2000);

    const unsubscribe = observeAuthState(async (u) => {
      if (!mounted) return;
      clearTimeout(safetyTimeout);
      
      setUser(u);
      if (u?.id) {
        // Race fetchFavorites with a small timeout so we don't block the UI forever
        try {
           const favPromise = fetchFavorites();
           const timeoutPromise = new Promise(resolve => setTimeout(() => resolve([]), 3000));
           const fav = await Promise.race([favPromise, timeoutPromise]);
           if (mounted) setFavorites(Array.isArray(fav) ? fav : []);
        } catch {
           if (mounted) setFavorites([]);
        }
      } else {
        if (mounted) setFavorites([]);
      }
      if (mounted) setInitializing(false);
    });

    return () => {
      mounted = false;
      clearTimeout(safetyTimeout);
      unsubscribe();
    };
  }, []);

  const register = useCallback(async ({ email, password, username }) => {
    const res = await registerUser({ email, password, username });
    setUser(res.user);
    (async () => {
      try {
        const favPromise = fetchFavorites();
        const timeoutPromise = new Promise((resolve) => setTimeout(() => resolve([]), 2000));
        const fav = await Promise.race([favPromise, timeoutPromise]);
        setFavorites(Array.isArray(fav) ? fav : []);
      } catch {
      }
    })();
    return res;
  }, []);

  const login = useCallback(async ({ identifier, password }) => {
    const res = await loginUser({ identifier, password });
    setUser(res.user);
    (async () => {
      try {
        const favPromise = fetchFavorites();
        const timeoutPromise = new Promise((resolve) => setTimeout(() => resolve([]), 2000));
        const fav = await Promise.race([favPromise, timeoutPromise]);
        setFavorites(Array.isArray(fav) ? fav : []);
      } catch {
      }
    })();
    return res;
  }, []);

  const logout = useCallback(async () => {
    await logoutUser();
    setUser(null);
    setFavorites([]);
  }, []);

  const toggleFavoriteCity = useCallback(
    async (city) => {
      if (!user?.id) return { ok: false, reason: 'requires_login' };

      const exists = favorites.some((c) => c.id === city.id);
      const nextFavorites = exists ? favorites.filter((c) => c.id !== city.id) : [...favorites, city];

      setFavorites(nextFavorites);
      if (exists) {
        await removeFavorite(city.id);
      } else {
        await addFavorite(city);
      }
      return { ok: true };
    },
    [favorites, user?.id]
  );

  const value = useMemo(
    () => ({
      initializing,
      user,
      favorites,
      register,
      login,
      logout,
      toggleFavoriteCity,
    }),
    [favorites, initializing, login, logout, register, toggleFavoriteCity, user]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
