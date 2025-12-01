/**
 * Context de Autenticación
 * Maneja el estado global de autenticación del usuario
 */

import React, { createContext, useState, useContext, useEffect } from 'react';
import { authService } from '../services/api';

// Crear el contexto
const AuthContext = createContext(null);

/**
 * Provider del contexto de autenticación
 */
export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);

  // Verificar autenticación al montar el componente
  useEffect(() => {
    const checkAuth = async () => {
      const storedToken = localStorage.getItem('token');
      const storedUser = localStorage.getItem('user');

      if (storedToken && storedUser) {
        setToken(storedToken);
        setUser(JSON.parse(storedUser));

        // Verificar que el token siga siendo válido
        try {
          const currentUser = await authService.getCurrentUser();
          setUser(currentUser);
          localStorage.setItem('user', JSON.stringify(currentUser));
        } catch (error) {
          // Token inválido, limpiar
          console.error('Error verificando autenticación:', error);
          logout();
        }
      }

      setLoading(false);
    };

    checkAuth();
  }, []);

  /**
   * Iniciar sesión
   */
  const login = async (credentials) => {
    try {
      const response = await authService.login(credentials);
      const { access_token, user: userData } = response;

      // Guardar en estado y localStorage
      setToken(access_token);
      setUser(userData);
      localStorage.setItem('token', access_token);
      localStorage.setItem('user', JSON.stringify(userData));

      return { success: true, user: userData };
    } catch (error) {
      console.error('Error en login:', error);

      // Verificar si se requiere MFA
      if (error.response?.headers['x-mfa-required'] === 'true') {
        return { success: false, mfaRequired: true };
      }

      throw error;
    }
  };

  /**
   * Registrar nuevo usuario
   */
  const register = async (userData) => {
    try {
      const newUser = await authService.register(userData);
      return { success: true, user: newUser };
    } catch (error) {
      console.error('Error en registro:', error);
      throw error;
    }
  };

  /**
   * Cerrar sesión
   */
  const logout = () => {
    setToken(null);
    setUser(null);
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  };

  /**
   * Habilitar MFA para el usuario actual
   */
  const enableMFA = async () => {
    try {
      const mfaData = await authService.enableMFA();

      // Actualizar usuario con MFA habilitado
      const updatedUser = { ...user, mfa_enabled: true };
      setUser(updatedUser);
      localStorage.setItem('user', JSON.stringify(updatedUser));

      return mfaData;
    } catch (error) {
      console.error('Error habilitando MFA:', error);
      throw error;
    }
  };

  // Computed properties
  const isAuthenticated = !!token && !!user;
  const isAdmin = user?.role === 'ADMIN';
  const isAuditor = user?.role === 'AUDITOR';

  const value = {
    user,
    token,
    loading,
    isAuthenticated,
    isAdmin,
    isAuditor,
    login,
    register,
    logout,
    enableMFA,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

/**
 * Hook personalizado para usar el contexto de autenticación
 */
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth debe ser usado dentro de un AuthProvider');
  }
  return context;
};

export default AuthContext;
