import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import {
  loginUser,
  registerUser,
  logoutUser,
  getCurrentUserProfile,
  subscribeAuth,
} from '../firebase/authService';
import { getUserProfile } from '../firebase/firestoreService';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('accio_user');
    return saved ? JSON.parse(saved) : null;
  });
  const [loading, setLoading] = useState(true);

  // Subscribe to Firebase Auth state changes
  useEffect(() => {
    const unsubscribe = subscribeAuth(async (firebaseUser) => {
      if (firebaseUser) {
        try {
          const profile = await getUserProfile(firebaseUser.uid);
          if (profile) {
            setUser(profile);
            localStorage.setItem('accio_user', JSON.stringify(profile));
          }
        } catch {
          setUser(null);
          localStorage.removeItem('accio_user');
        }
      } else {
        setUser(null);
        localStorage.removeItem('accio_user');
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const login = useCallback(async (email, password) => {
    const profile = await loginUser(email, password);
    setUser(profile);
    localStorage.setItem('accio_user', JSON.stringify(profile));
    return profile;
  }, []);

  const register = useCallback(async ({ username, email, password }) => {
    const profile = await registerUser({ username, email, password });
    setUser(profile);
    localStorage.setItem('accio_user', JSON.stringify(profile));
    return profile;
  }, []);

  const logout = useCallback(async () => {
    try {
      await logoutUser();
    } catch {
      // ignore
    }
    localStorage.removeItem('accio_user');
    setUser(null);
  }, []);

  const refreshUser = useCallback(async () => {
    try {
      const profile = await getCurrentUserProfile();
      if (profile) {
        setUser(profile);
        localStorage.setItem('accio_user', JSON.stringify(profile));
      }
    } catch {
      // ignore
    }
  }, []);

  const value = {
    user,
    loading,
    isAuthenticated: !!user,
    login,
    register,
    logout,
    refreshUser,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

export default AuthContext;
