/**
 * Componente Users
 * Lista de usuarios del sistema (solo para administradores)
 */

import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { userService } from '../services/api';

const Users = () => {
  const { isAdmin } = useAuth();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  /**
   * Cargar usuarios al montar el componente
   */
  useEffect(() => {
    const loadUsers = async () => {
      setLoading(true);
      setError('');

      try {
        const usersData = await userService.getUsers();
        setUsers(usersData);
      } catch (err) {
        console.error('Error cargando usuarios:', err);
        setError(
          err.response?.data?.detail ||
          'Error al cargar la lista de usuarios'
        );
      } finally {
        setLoading(false);
      }
    };

    loadUsers();
  }, []);

  /**
   * Formatear fecha
   */
  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleString('es-ES', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  // Verificar permisos
  if (!isAdmin) {
    return (
      <div className="users-container">
        <div className="alert alert-error">
          <strong>Acceso Denegado</strong>
          <p>No tienes permisos para ver esta página.</p>
        </div>
      </div>
    );
  }

  // Mostrar loading
  if (loading) {
    return (
      <div className="users-container">
        <div className="loading">Cargando usuarios...</div>
      </div>
    );
  }

  // Mostrar error
  if (error) {
    return (
      <div className="users-container">
        <div className="alert alert-error">{error}</div>
      </div>
    );
  }

  return (
    <div className="users-container">
      <div className="users-header">
        <h1>Gestión de Usuarios</h1>
        <p>Lista completa de usuarios del sistema</p>
      </div>

      {/* Estadísticas rápidas */}
      <div className="users-stats">
        <div className="stat-item">
          <span className="stat-label">Total de Usuarios:</span>
          <span className="stat-value">{users.length}</span>
        </div>
        <div className="stat-item">
          <span className="stat-label">Con MFA:</span>
          <span className="stat-value">
            {users.filter(u => u.mfa_enabled).length}
          </span>
        </div>
        <div className="stat-item">
          <span className="stat-label">Administradores:</span>
          <span className="stat-value">
            {users.filter(u => u.role === 'ADMIN').length}
          </span>
        </div>
      </div>

      {/* Tabla de usuarios */}
      <div className="table-container">
        {users.length === 0 ? (
          <div className="empty-state">No hay usuarios registrados</div>
        ) : (
          <table className="users-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Usuario</th>
                <th>Email</th>
                <th>Rol</th>
                <th>MFA</th>
                <th>Fecha de Registro</th>
              </tr>
            </thead>
            <tbody>
              {users.map((user) => (
                <tr key={user.id}>
                  <td>#{user.id}</td>
                  <td>
                    <strong>{user.username}</strong>
                  </td>
                  <td>{user.email}</td>
                  <td>
                    <span className={`role-badge role-${user.role.toLowerCase()}`}>
                      {user.role}
                    </span>
                  </td>
                  <td>
                    <span
                      className={`status-badge ${
                        user.mfa_enabled ? 'status-success' : 'status-warning'
                      }`}
                    >
                      {user.mfa_enabled ? '✓ Habilitado' : '✗ Deshabilitado'}
                    </span>
                  </td>
                  <td>{formatDate(user.created_at)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Información adicional */}
      <div className="users-footer">
        <div className="alert alert-info">
          <strong>Roles del Sistema:</strong>
          <ul>
            <li><strong>ADMIN:</strong> Acceso completo al sistema, puede gestionar usuarios y resolver alertas</li>
            <li><strong>AUDITOR:</strong> Puede ver logs y alertas, pero no puede modificar el sistema</li>
            <li><strong>USER:</strong> Acceso básico al dashboard y su perfil</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default Users;
