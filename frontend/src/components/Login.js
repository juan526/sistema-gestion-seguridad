/**
 * Componente de Login
 * Formulario de inicio de sesión con soporte para MFA
 */

import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Login = () => {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [formData, setFormData] = useState({
    username: '',
    password: '',
    mfa_code: '',
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [mfaRequired, setMfaRequired] = useState(false);

  /**
   * Manejar cambios en los inputs
   */
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
    setError(''); // Limpiar error al escribir
  };

  /**
   * Manejar submit del formulario
   */
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      // Preparar credenciales
      const credentials = {
        username: formData.username,
        password: formData.password,
      };

      // Agregar código MFA si es requerido
      if (mfaRequired && formData.mfa_code) {
        credentials.mfa_code = formData.mfa_code;
      }

      const result = await login(credentials);

      if (result.success) {
        // Login exitoso, redirigir al dashboard
        navigate('/dashboard');
      } else if (result.mfaRequired) {
        // Se requiere código MFA
        setMfaRequired(true);
        setError('Por favor ingresa tu código MFA');
      }
    } catch (err) {
      console.error('Error en login:', err);
      setError(
        err.response?.data?.detail ||
        'Error al iniciar sesión. Verifica tus credenciales.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-card">
        <div className="auth-header">
          <h1>🔒 Iniciar Sesión</h1>
          <p>Sistema de Gestión de Seguridad Avanzada</p>
        </div>

        <form onSubmit={handleSubmit} className="auth-form">
          {error && (
            <div className="alert alert-error">
              {error}
            </div>
          )}

          <div className="form-group">
            <label htmlFor="username">Usuario</label>
            <input
              type="text"
              id="username"
              name="username"
              value={formData.username}
              onChange={handleChange}
              placeholder="Ingresa tu usuario"
              required
              disabled={loading}
              autoComplete="username"
            />
          </div>

          <div className="form-group">
            <label htmlFor="password">Contraseña</label>
            <input
              type="password"
              id="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              placeholder="Ingresa tu contraseña"
              required
              disabled={loading}
              autoComplete="current-password"
            />
          </div>

          {/* Campo MFA - Solo mostrar si es requerido */}
          {mfaRequired && (
            <div className="form-group">
              <label htmlFor="mfa_code">Código MFA</label>
              <input
                type="text"
                id="mfa_code"
                name="mfa_code"
                value={formData.mfa_code}
                onChange={handleChange}
                placeholder="Código de 6 dígitos"
                maxLength="6"
                required
                disabled={loading}
                autoComplete="one-time-code"
              />
              <small>Ingresa el código de tu aplicación de autenticación</small>
            </div>
          )}

          <button
            type="submit"
            className="btn btn-primary btn-block"
            disabled={loading}
          >
            {loading ? 'Iniciando sesión...' : 'Iniciar Sesión'}
          </button>
        </form>

        <div className="auth-footer">
          <p>
            ¿No tienes una cuenta?{' '}
            <Link to="/register" className="link">
              Regístrate aquí
            </Link>
          </p>
        </div>

        {/* Usuarios de prueba */}
        <div className="test-credentials">
          <small>
            <strong>Usuarios de prueba:</strong>
            <br />
            Admin: admin / admin123
            <br />
            Usuario: usuario / usuario123
            <br />
            Auditor: auditor / auditor123
          </small>
        </div>
      </div>
    </div>
  );
};

export default Login;
