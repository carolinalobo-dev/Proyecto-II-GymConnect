import { createContext, useContext, useState } from 'react';
import { authAPI } from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try { return JSON.parse(localStorage.getItem('usuario')); } catch { return null; }
  });
  const [isAuthenticated, setIsAuthenticated] = useState(() => !!localStorage.getItem('token'));
  const loading = false;

  const guardarSesion = ({ token, usuario }) => {
    localStorage.setItem('token', token);
    localStorage.setItem('usuario', JSON.stringify(usuario));
    setUser(usuario);
    setIsAuthenticated(true);
  };

  const login = async (userData) => {
    try {
      const response = await authAPI.iniciarSesion(userData);
      guardarSesion(response.data);
      return { success: true };
    } catch (error) {
      return { success: false, message: error.response?.data?.error || 'Error en el login' };
    }
  };

  const register = async (userData) => {
    try {
      const response = await authAPI.registrarse(userData);
      guardarSesion(response.data);
      return { success: true };
    } catch (error) {
      return { success: false, message: error.response?.data?.error || 'Error en el registro' };
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('usuario');
    setUser(null);
    setIsAuthenticated(false);
  };

  return (
    <AuthContext.Provider value={{ user, isAuthenticated, loading, login, register, logout, setUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
export default AuthContext;
