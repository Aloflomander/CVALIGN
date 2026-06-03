import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import authAPI from '../api/auth';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('cvalign_user');
    return saved ? JSON.parse(saved) : null;
  });
  const [loading, setLoading] = useState(true);

  // Validate token on mount
  useEffect(() => {
    const token = localStorage.getItem('cvalign_access_token');
    if (token) {
      authAPI.getMe()
        .then((res) => {
          setUser(res.data);
          localStorage.setItem('cvalign_user', JSON.stringify(res.data));
        })
        .catch(() => {
          // Token invalid
          localStorage.removeItem('cvalign_access_token');
          localStorage.removeItem('cvalign_refresh_token');
          localStorage.removeItem('cvalign_user');
          setUser(null);
        })
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, []);

  const login = useCallback(async (email, password) => {
    const res = await authAPI.login({ email, password });
    const { access_token, refresh_token } = res.data;

    localStorage.setItem('cvalign_access_token', access_token);
    localStorage.setItem('cvalign_refresh_token', refresh_token);

    // Fetch user profile
    const userRes = await authAPI.getMe();
    setUser(userRes.data);
    localStorage.setItem('cvalign_user', JSON.stringify(userRes.data));

    return userRes.data;
  }, []);

  const signup = useCallback(async (data) => {
    const res = await authAPI.signup(data);
    return res.data;
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem('cvalign_access_token');
    localStorage.removeItem('cvalign_refresh_token');
    localStorage.removeItem('cvalign_user');
    setUser(null);
  }, []);

  const value = {
    user,
    loading,
    login,
    signup,
    logout,
    isAuthenticated: !!user,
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
