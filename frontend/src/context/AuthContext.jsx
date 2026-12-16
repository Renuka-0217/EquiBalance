import { createContext, useContext, useState } from 'react';
import axiosClient from '../api/axiosClient';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem('equibalance_token'));
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('equibalance_user');
    try {
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const persistSession = (authData) => {
    const jwt = authData.token;
    const userInfo = {
      id: authData.userId ?? authData.id,
      fullName: authData.fullName,
      email: authData.email,
    };
    localStorage.setItem('equibalance_token', jwt);
    localStorage.setItem('equibalance_user', JSON.stringify(userInfo));
    setToken(jwt);
    setUser(userInfo);
  };

  const login = async (email, password) => {
    const response = await axiosClient.post('/auth/login', { email, password });
    persistSession(response.data);
    return response.data;
  };

  const register = async (fullName, email, password) => {
    const response = await axiosClient.post('/auth/register', {
      fullName,
      email,
      password,
    });
    if (response.data?.token) {
      persistSession(response.data);
    }
    return response.data;
  };

  const logout = () => {
    localStorage.removeItem('equibalance_token');
    localStorage.removeItem('equibalance_user');
    setToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        token,
        user,
        isAuthenticated: Boolean(token),
        login,
        register,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used inside an AuthProvider');
  }
  return context;
}
