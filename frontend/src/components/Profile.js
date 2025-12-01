/**
 * Componente Profile
 * Perfil del usuario y gestión de MFA
 */

import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';

const Profile = () => {
  const { user, enableMFA } = useAuth();
  const [mfaSecret, setMfaSecret] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showMfaInfo, setShowMfaInfo] = useState(false);

  /**
   * Habilitar MFA para el usuario
   */
  const handleEnableMFA = async () => {
    setError('');
    setLoading(true);

    try {
      const mfaData = await enableMFA();
      setMfaSecret(mfaData);
      setShowMfaInfo(true);
    } catch (err) {
      console.error('Error habilitando MFA:', err);
      setError(
        err.response?.data?.detail ||
        'Error al habilitar MFA. Por favor intenta de nuevo.'
      );
    } finally {
      setLoading(false);
    }
  };

  /**
   * Formatear fecha
   */
  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleString('es-ES', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <div className="profile-container">
      <div className="profile-header">
        <h1>Mi Perfil</h1>
        <p>Información de tu cuenta y configuración de seguridad</p>
      </div>

      {/* Información del usuario */}
      <div className="profile-section">
        <h2>Información Personal</h2>
        <div className="info-grid">
          <div className="info-item">
            <label>ID de Usuario</label>
            <div className="info-value">#{user?.id}</div>
          </div>

          <div className="info-item">
            <label>Nombre de Usuario</label>
            <div className="info-value">{user?.username}</div>
          </div>

          <div className="info-item">
            <label>Email</label>
            <div className="info-value">{user?.email}</div>
          </div>

          <div className="info-item">
            <label>Rol</label>
            <div className="info-value">
              <span className={`role-badge role-${user?.role.toLowerCase()}`}>
                {user?.role}
              </span>
            </div>
          </div>

          <div className="info-item">
            <label>Fecha de Registro</label>
            <div className="info-value">{formatDate(user?.created_at)}</div>
          </div>

          <div className="info-item">
            <label>MFA Habilitado</label>
            <div className="info-value">
              <span className={`status-badge ${user?.mfa_enabled ? 'status-success' : 'status-warning'}`}>
                {user?.mfa_enabled ? '✓ Sí' : '✗ No'}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Autenticación Multifactor */}
      <div className="profile-section">
        <h2>Autenticación Multifactor (MFA)</h2>

        {user?.mfa_enabled ? (
          <div className="alert alert-success">
            <strong>✓ MFA Habilitado</strong>
            <p>Tu cuenta está protegida con autenticación de dos factores.</p>
          </div>
        ) : (
          <>
            <div className="alert alert-info">
              <strong>Mejora la seguridad de tu cuenta</strong>
              <p>
                La autenticación multifactor (MFA) agrega una capa adicional de seguridad
                a tu cuenta. Necesitarás tu contraseña y un código de tu teléfono para iniciar sesión.
              </p>
            </div>

            {error && (
              <div className="alert alert-error">
                {error}
              </div>
            )}

            <button
              onClick={handleEnableMFA}
              className="btn btn-primary"
              disabled={loading}
            >
              {loading ? 'Habilitando...' : 'Habilitar MFA'}
            </button>
          </>
        )}

        {/* Mostrar información de MFA después de habilitar */}
        {showMfaInfo && mfaSecret && (
          <div className="mfa-setup">
            <div className="alert alert-success">
              <strong>¡MFA Habilitado Exitosamente!</strong>
            </div>

            <div className="mfa-instructions">
              <h3>Configuración de MFA</h3>
              <p>Sigue estos pasos para configurar tu aplicación de autenticación:</p>

              <ol>
                <li>Descarga una app de autenticación (Google Authenticator, Authy, etc.)</li>
                <li>Escanea el código QR o ingresa el secreto manualmente</li>
                <li>Guarda el código de respaldo de forma segura</li>
              </ol>

              <div className="mfa-secret-box">
                <label>Secreto MFA (guárdalo de forma segura):</label>
                <div className="secret-value">
                  <code>{mfaSecret.mfa_secret}</code>
                </div>
              </div>

              <div className="mfa-qr-box">
                <label>URL para generar QR:</label>
                <div className="qr-info">
                  <small>{mfaSecret.qr_url}</small>
                </div>
                <p className="help-text">
                  Usa esta URL en un generador de códigos QR online o directamente en tu app de autenticación.
                </p>
              </div>

              <div className="alert alert-warning">
                <strong>⚠️ Importante:</strong>
                <p>
                  Guarda el secreto MFA en un lugar seguro. Si pierdes acceso a tu aplicación
                  de autenticación, necesitarás este secreto para recuperar el acceso.
                </p>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Consejos de seguridad */}
      <div className="profile-section">
        <h2>Consejos de Seguridad</h2>
        <ul className="security-tips">
          <li>✓ Usa una contraseña única y fuerte</li>
          <li>✓ Habilita MFA para mayor seguridad</li>
          <li>✓ No compartas tus credenciales con nadie</li>
          <li>✓ Cierra sesión al terminar de usar el sistema</li>
          <li>✓ Revisa regularmente los logs de acceso</li>
        </ul>
      </div>
    </div>
  );
};

export default Profile;
