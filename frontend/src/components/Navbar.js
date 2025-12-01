/**
 * Componente Navbar
 * Barra de navegación principal del sistema
 */

import React from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Navbar = () => {
  const { user, isAdmin, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  /**
   * Manejar cierre de sesión
   */
  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  /**
   * Verificar si la ruta está activa
   */
  const isActive = (path) => {
    return location.pathname === path ? 'active' : '';
  };

  return (
    <nav className="navbar">
      <div className="navbar-container">
        {/* Logo y título */}
        <div className="navbar-brand">
          <Link to="/dashboard" className="brand-link">
            <span className="brand-icon">🔒</span>
            <span className="brand-text">Security App</span>
          </Link>
        </div>

        {/* Links de navegación */}
        <div className="navbar-menu">
          <Link
            to="/dashboard"
            className={`nav-link ${isActive('/dashboard')}`}
          >
            Dashboard
          </Link>

          {isAdmin && (
            <Link
              to="/users"
              className={`nav-link ${isActive('/users')}`}
            >
              Usuarios
            </Link>
          )}

          <Link
            to="/profile"
            className={`nav-link ${isActive('/profile')}`}
          >
            Perfil
          </Link>
        </div>

        {/* Información del usuario y logout */}
        <div className="navbar-user">
          <div className="user-info">
            <span className="user-name">{user?.username}</span>
            <span className="user-role">{user?.role}</span>
          </div>
          <button onClick={handleLogout} className="btn btn-logout">
            Cerrar Sesión
          </button>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
