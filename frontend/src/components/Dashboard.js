/**
 * Componente Dashboard
 * Panel principal con estadísticas, alertas y logs del sistema
 */

import React, { useReducer, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { dashboardService, monitoringService } from '../services/api';

// Action types para el reducer
const ACTION_TYPES = {
  SET_LOADING: 'SET_LOADING',
  SET_STATS: 'SET_STATS',
  SET_ALERTS: 'SET_ALERTS',
  SET_LOGS: 'SET_LOGS',
  SET_ERROR: 'SET_ERROR',
  RESOLVE_ALERT: 'RESOLVE_ALERT',
  UPDATE_FILTER: 'UPDATE_FILTER',
};

// Estado inicial
const initialState = {
  stats: null,
  alerts: [],
  logs: [],
  loading: true,
  error: null,
  filter: {
    alertResolved: false, // false = no resueltas, true = resueltas, null = todas
    logLimit: 50,
  },
};

// Reducer para manejar el estado
const dashboardReducer = (state, action) => {
  switch (action.type) {
    case ACTION_TYPES.SET_LOADING:
      return { ...state, loading: action.payload };

    case ACTION_TYPES.SET_STATS:
      return { ...state, stats: action.payload, error: null };

    case ACTION_TYPES.SET_ALERTS:
      return { ...state, alerts: action.payload, error: null };

    case ACTION_TYPES.SET_LOGS:
      return { ...state, logs: action.payload, error: null };

    case ACTION_TYPES.SET_ERROR:
      return { ...state, error: action.payload, loading: false };

    case ACTION_TYPES.RESOLVE_ALERT:
      return {
        ...state,
        alerts: state.alerts.map((alert) =>
          alert.id === action.payload ? { ...alert, resolved: true } : alert
        ),
      };

    case ACTION_TYPES.UPDATE_FILTER:
      return {
        ...state,
        filter: { ...state.filter, ...action.payload },
      };

    default:
      return state;
  }
};

const Dashboard = () => {
  const { user, isAdmin, isAuditor } = useAuth();
  const [state, dispatch] = useReducer(dashboardReducer, initialState);

  /**
   * Cargar estadísticas del dashboard
   */
  const loadStats = async () => {
    try {
      const stats = await dashboardService.getStats();
      dispatch({ type: ACTION_TYPES.SET_STATS, payload: stats });
    } catch (error) {
      console.error('Error cargando estadísticas:', error);
      dispatch({
        type: ACTION_TYPES.SET_ERROR,
        payload: 'Error al cargar estadísticas',
      });
    }
  };

  /**
   * Cargar alertas de seguridad
   */
  const loadAlerts = async () => {
    // Solo admin y auditor pueden ver alertas
    if (!isAdmin && !isAuditor) return;

    try {
      const alerts = await monitoringService.getAlerts(state.filter.alertResolved);
      dispatch({ type: ACTION_TYPES.SET_ALERTS, payload: alerts });
    } catch (error) {
      console.error('Error cargando alertas:', error);
    }
  };

  /**
   * Cargar logs de acceso
   */
  const loadLogs = async () => {
    // Solo admin y auditor pueden ver logs
    if (!isAdmin && !isAuditor) return;

    try {
      const logs = await monitoringService.getLogs(state.filter.logLimit);
      dispatch({ type: ACTION_TYPES.SET_LOGS, payload: logs });
    } catch (error) {
      console.error('Error cargando logs:', error);
    }
  };

  /**
   * Cargar todos los datos al montar
   */
  useEffect(() => {
    const loadData = async () => {
      dispatch({ type: ACTION_TYPES.SET_LOADING, payload: true });
      await Promise.all([loadStats(), loadAlerts(), loadLogs()]);
      dispatch({ type: ACTION_TYPES.SET_LOADING, payload: false });
    };

    loadData();
  }, [state.filter]); // Recargar cuando cambian los filtros

  /**
   * Resolver una alerta (solo admin)
   */
  const handleResolveAlert = async (alertId) => {
    if (!isAdmin) return;

    try {
      await monitoringService.resolveAlert(alertId);
      dispatch({ type: ACTION_TYPES.RESOLVE_ALERT, payload: alertId });

      // Recargar alertas para actualizar el conteo
      await loadAlerts();
      await loadStats();
    } catch (error) {
      console.error('Error resolviendo alerta:', error);
      alert('Error al resolver la alerta');
    }
  };

  /**
   * Cambiar filtro de alertas
   */
  const handleAlertFilterChange = (e) => {
    const value = e.target.value;
    const resolved = value === 'all' ? null : value === 'resolved';
    dispatch({
      type: ACTION_TYPES.UPDATE_FILTER,
      payload: { alertResolved: resolved },
    });
  };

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

  // Mostrar loading
  if (state.loading) {
    return (
      <div className="dashboard-container">
        <div className="loading">Cargando dashboard...</div>
      </div>
    );
  }

  // Mostrar error
  if (state.error) {
    return (
      <div className="dashboard-container">
        <div className="alert alert-error">{state.error}</div>
      </div>
    );
  }

  return (
    <div className="dashboard-container">
      <div className="dashboard-header">
        <h1>Dashboard de Seguridad</h1>
        <p>Bienvenido, {user?.username} ({user?.role})</p>
      </div>

      {/* Estadísticas */}
      {state.stats && (
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-icon">👥</div>
            <div className="stat-info">
              <div className="stat-label">Total Usuarios</div>
              <div className="stat-value">{state.stats.total_users}</div>
            </div>
          </div>

          <div className="stat-card alert-card">
            <div className="stat-icon">⚠️</div>
            <div className="stat-info">
              <div className="stat-label">Alertas Activas</div>
              <div className="stat-value">{state.stats.active_alerts}</div>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon">📊</div>
            <div className="stat-info">
              <div className="stat-label">Total Logs</div>
              <div className="stat-value">{state.stats.total_logs}</div>
            </div>
          </div>

          <div className="stat-card danger-card">
            <div className="stat-icon">🚫</div>
            <div className="stat-info">
              <div className="stat-label">Login Fallidos</div>
              <div className="stat-value">{state.stats.failed_logins}</div>
            </div>
          </div>

          <div className="stat-card success-card">
            <div className="stat-icon">🔐</div>
            <div className="stat-info">
              <div className="stat-label">Usuarios con MFA</div>
              <div className="stat-value">{state.stats.mfa_users}</div>
            </div>
          </div>
        </div>
      )}

      {/* Alertas - Solo para admin y auditor */}
      {(isAdmin || isAuditor) && (
        <div className="section">
          <div className="section-header">
            <h2>Alertas de Seguridad</h2>
            <select onChange={handleAlertFilterChange} className="filter-select">
              <option value="unresolved">No Resueltas</option>
              <option value="resolved">Resueltas</option>
              <option value="all">Todas</option>
            </select>
          </div>

          <div className="alerts-list">
            {state.alerts.length === 0 ? (
              <div className="empty-state">No hay alertas para mostrar</div>
            ) : (
              state.alerts.map((alert) => (
                <div
                  key={alert.id}
                  className={`alert-item severity-${alert.severity.toLowerCase()} ${
                    alert.resolved ? 'resolved' : ''
                  }`}
                >
                  <div className="alert-content">
                    <div className="alert-header">
                      <span className="alert-severity">{alert.severity}</span>
                      <span className="alert-time">{formatDate(alert.timestamp)}</span>
                    </div>
                    <div className="alert-message">{alert.message}</div>
                    {alert.resolved && (
                      <div className="alert-status">✓ Resuelta</div>
                    )}
                  </div>
                  {!alert.resolved && isAdmin && (
                    <button
                      onClick={() => handleResolveAlert(alert.id)}
                      className="btn btn-small btn-success"
                    >
                      Resolver
                    </button>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* Logs de Acceso - Solo para admin y auditor */}
      {(isAdmin || isAuditor) && (
        <div className="section">
          <div className="section-header">
            <h2>Logs de Acceso Recientes</h2>
            <span className="section-subtitle">
              Mostrando últimos {state.filter.logLimit} registros
            </span>
          </div>

          <div className="table-container">
            {state.logs.length === 0 ? (
              <div className="empty-state">No hay logs para mostrar</div>
            ) : (
              <table className="logs-table">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Usuario</th>
                    <th>Acción</th>
                    <th>IP</th>
                    <th>Fecha</th>
                    <th>Estado</th>
                  </tr>
                </thead>
                <tbody>
                  {state.logs.map((log) => (
                    <tr key={log.id}>
                      <td>{log.id}</td>
                      <td>#{log.user_id}</td>
                      <td>{log.action}</td>
                      <td>{log.ip_address}</td>
                      <td>{formatDate(log.timestamp)}</td>
                      <td>
                        <span
                          className={`status-badge ${
                            log.success ? 'status-success' : 'status-error'
                          }`}
                        >
                          {log.success ? '✓ Exitoso' : '✗ Fallido'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
