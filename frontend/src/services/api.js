/**
 * Configuración de Axios y servicios de API
 * Gestión de peticiones HTTP al backend
 */

import axios from 'axios';

// Configuración base de Axios
const api = axios.create({
  baseURL: 'http://localhost:8000/api',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Interceptor de request - Agregar token de autenticación
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Interceptor de response - Manejar errores de autenticación
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Token inválido o expirado
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// ==================== SERVICIOS DE AUTENTICACIÓN ====================

export const authService = {
  /**
   * Registrar un nuevo usuario
   */
  register: async (userData) => {
    const response = await api.post('/auth/register', userData);
    return response.data;
  },

  /**
   * Iniciar sesión
   */
  login: async (credentials) => {
    const response = await api.post('/auth/login', credentials);
    return response.data;
  },

  /**
   * Habilitar autenticación multifactor
   */
  enableMFA: async () => {
    const response = await api.post('/auth/enable-mfa');
    return response.data;
  },

  /**
   * Obtener usuario actual
   */
  getCurrentUser: async () => {
    const response = await api.get('/users/me');
    return response.data;
  },
};

// ==================== SERVICIOS DE USUARIOS ====================

export const userService = {
  /**
   * Obtener todos los usuarios (solo admin)
   */
  getUsers: async () => {
    const response = await api.get('/users');
    return response.data;
  },

  /**
   * Obtener información del usuario actual
   */
  getMe: async () => {
    const response = await api.get('/users/me');
    return response.data;
  },
};

// ==================== SERVICIOS DE MONITOREO ====================

export const monitoringService = {
  /**
   * Obtener logs de acceso
   */
  getLogs: async (limit = 50) => {
    const response = await api.get('/logs', { params: { limit } });
    return response.data;
  },

  /**
   * Obtener alertas de seguridad
   */
  getAlerts: async (resolved = null) => {
    const params = resolved !== null ? { resolved } : {};
    const response = await api.get('/alerts', { params });
    return response.data;
  },

  /**
   * Resolver una alerta
   */
  resolveAlert: async (alertId) => {
    const response = await api.put(`/alerts/${alertId}/resolve`);
    return response.data;
  },
};

// ==================== SERVICIOS DE DASHBOARD ====================

export const dashboardService = {
  /**
   * Obtener estadísticas del dashboard
   */
  getStats: async () => {
    const response = await api.get('/dashboard/stats');
    return response.data;
  },
};

export default api;
