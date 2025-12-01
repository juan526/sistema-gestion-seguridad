/**
 * Componente principal de la aplicación
 * Configuración de rutas y navegación
 */

import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Login from './components/Login';
import Register from './components/Register';
import Dashboard from './components/Dashboard';
import Profile from './components/Profile';
import Users from './components/Users';
import Navbar from './components/Navbar';
import './App.css';

/**
 * Componente para rutas protegidas
 * Requiere autenticación y opcionalmente permisos de admin
 */
const ProtectedRoute = ({ children, requireAdmin = false }) => {
  const { isAuthenticated, isAdmin, loading } = useAuth();

  // Mostrar loading mientras verifica autenticación
  if (loading) {
    return (
      <div className="loading-container">
        <div className="loading">Cargando...</div>
      </div>
    );
  }

  // Redirigir a login si no está autenticado
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  // Redirigir a dashboard si requiere admin y no lo es
  if (requireAdmin && !isAdmin) {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
};

/**
 * Componente para rutas públicas
 * Redirige a dashboard si ya está autenticado
 */
const PublicRoute = ({ children }) => {
  const { isAuthenticated, loading } = useAuth();

  // Mostrar loading mientras verifica autenticación
  if (loading) {
    return (
      <div className="loading-container">
        <div className="loading">Cargando...</div>
      </div>
    );
  }

  // Redirigir a dashboard si ya está autenticado
  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
};

/**
 * Contenido principal de la aplicación con rutas
 */
function AppContent() {
  const { isAuthenticated } = useAuth();

  return (
    <div className="app">
      {/* Mostrar navbar solo si está autenticado */}
      {isAuthenticated && <Navbar />}

      {/* Contenido principal */}
      <main className="main-content">
        <Routes>
          {/* Ruta raíz - Redirigir a dashboard */}
          <Route path="/" element={<Navigate to="/dashboard" replace />} />

          {/* Rutas públicas */}
          <Route
            path="/login"
            element={
              <PublicRoute>
                <Login />
              </PublicRoute>
            }
          />

          <Route
            path="/register"
            element={
              <PublicRoute>
                <Register />
              </PublicRoute>
            }
          />

          {/* Rutas protegidas */}
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <Dashboard />
              </ProtectedRoute>
            }
          />

          <Route
            path="/profile"
            element={
              <ProtectedRoute>
                <Profile />
              </ProtectedRoute>
            }
          />

          <Route
            path="/users"
            element={
              <ProtectedRoute requireAdmin={true}>
                <Users />
              </ProtectedRoute>
            }
          />

          {/* Ruta 404 */}
          <Route
            path="*"
            element={
              <div className="not-found">
                <h1>404</h1>
                <p>Página no encontrada</p>
                <a href="/dashboard" className="btn btn-primary">
                  Volver al Dashboard
                </a>
              </div>
            }
          />
        </Routes>
      </main>
    </div>
  );
}

/**
 * Componente principal que envuelve todo con el AuthProvider
 */
function App() {
  return (
    <AuthProvider>
      <Router>
        <AppContent />
      </Router>
    </AuthProvider>
  );
}

export default App;
