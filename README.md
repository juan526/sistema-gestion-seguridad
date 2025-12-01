# Sistema de Gestión de Seguridad Avanzada

Sistema completo de gestión de seguridad con autenticación multifactor (MFA), monitoreo de accesos en tiempo real y dashboard interactivo.

## Descripción

Aplicación full-stack moderna que implementa un sistema robusto de seguridad con las siguientes características:

- **Autenticación JWT**: Tokens seguros con expiración configurable
- **Autenticación Multifactor (MFA)**: Capa adicional de seguridad usando códigos de un solo uso
- **Sistema de Roles**: ADMIN, USER, y AUDITOR con permisos diferenciados
- **Monitoreo en Tiempo Real**: Logs de acceso y alertas de seguridad
- **Dashboard Interactivo**: Visualización de estadísticas y métricas del sistema
- **API REST Completa**: Documentación automática con Swagger/OpenAPI

## Tecnologías Utilizadas

### Backend
- **FastAPI**: Framework moderno de Python para APIs
- **Uvicorn**: Servidor ASGI de alto rendimiento
- **Pydantic**: Validación de datos y modelos
- **PyJWT**: Generación y validación de tokens JWT
- **Swagger/OpenAPI**: Documentación automática de la API

### Frontend
- **React 18**: Biblioteca de JavaScript para interfaces de usuario
- **React Router DOM v6**: Navegación y rutas
- **Axios**: Cliente HTTP para peticiones a la API
- **Context API**: Gestión de estado global
- **Hooks**: useState, useEffect, useContext, useReducer

## Estructura del Proyecto

```
security-app-project/
├── backend/
│   ├── main.py                 # API FastAPI completa
│   ├── requirements.txt        # Dependencias de Python
│   └── .env.example           # Variables de entorno
├── frontend/
│   ├── public/
│   │   └── index.html         # HTML principal
│   ├── src/
│   │   ├── components/
│   │   │   ├── Dashboard.js   # Dashboard principal
│   │   │   ├── Login.js       # Formulario de login
│   │   │   ├── Register.js    # Formulario de registro
│   │   │   ├── Navbar.js      # Barra de navegación
│   │   │   ├── Profile.js     # Perfil de usuario
│   │   │   └── Users.js       # Lista de usuarios
│   │   ├── context/
│   │   │   └── AuthContext.js # Context de autenticación
│   │   ├── services/
│   │   │   └── api.js         # Configuración de Axios
│   │   ├── App.js             # Componente principal
│   │   ├── App.css            # Estilos globales
│   │   └── index.js           # Punto de entrada
│   └── package.json           # Dependencias de Node.js
├── README.md                   # Este archivo
└── .gitignore                 # Archivos ignorados por Git
```

## Instalación y Configuración

### Requisitos Previos

- Python 3.8 o superior
- Node.js 16 o superior
- npm o yarn

### Instalación del Backend

1. Navega a la carpeta del backend:
```bash
cd backend
```

2. Crea un entorno virtual (opcional pero recomendado):
```bash
python -m venv venv

# En Windows
venv\Scripts\activate

# En Linux/Mac
source venv/bin/activate
```

3. Instala las dependencias:
```bash
pip install -r requirements.txt
```

4. Ejecuta el servidor:
```bash
python main.py
```

El servidor estará disponible en: **http://localhost:8000**
Documentación Swagger: **http://localhost:8000/api/docs**

### Instalación del Frontend

1. Navega a la carpeta del frontend:
```bash
cd frontend
```

2. Instala las dependencias:
```bash
npm install
```

3. Inicia la aplicación:
```bash
npm start
```

La aplicación estará disponible en: **http://localhost:3000**

## Usuarios de Prueba

El sistema viene con tres usuarios precargados:

| Usuario  | Contraseña  | Rol      | Descripción                                    |
|----------|-------------|----------|------------------------------------------------|
| admin    | admin123    | ADMIN    | Acceso completo, puede gestionar todo el sistema |
| usuario  | usuario123  | USER     | Acceso básico al dashboard y perfil            |
| auditor  | auditor123  | AUDITOR  | Puede ver logs y alertas, sin permisos de modificación |

## Endpoints de la API

### Autenticación
- `POST /api/auth/register` - Registrar nuevo usuario
- `POST /api/auth/login` - Iniciar sesión
- `POST /api/auth/enable-mfa` - Habilitar MFA (requiere autenticación)

### Usuarios
- `GET /api/users/me` - Obtener usuario actual (requiere autenticación)
- `GET /api/users` - Listar todos los usuarios (solo admin)

### Monitoreo
- `GET /api/logs` - Obtener logs de acceso (admin/auditor)
- `GET /api/alerts` - Obtener alertas de seguridad (admin/auditor)
- `PUT /api/alerts/{alert_id}/resolve` - Resolver alerta (solo admin)

### Dashboard
- `GET /api/dashboard/stats` - Obtener estadísticas del sistema (requiere autenticación)

### General
- `GET /` - Información de la API
- `GET /api/health` - Estado del sistema

## Características del Sistema

### Autenticación y Seguridad

- **Hash de Contraseñas**: Las contraseñas se almacenan hasheadas usando SHA256
- **Tokens JWT**: Autenticación basada en tokens con expiración de 30 minutos
- **MFA (Autenticación Multifactor)**: Soporte para códigos de un solo uso
- **Rutas Protegidas**: Control de acceso basado en roles

### Sistema de Roles

#### ADMIN (Administrador)
- Acceso completo al sistema
- Gestión de usuarios
- Resolución de alertas de seguridad
- Visualización de logs y estadísticas

#### AUDITOR
- Visualización de logs de acceso
- Visualización de alertas de seguridad
- Acceso al dashboard
- Sin permisos de modificación

#### USER (Usuario Regular)
- Acceso al dashboard básico
- Gestión de su propio perfil
- Habilitación de MFA

### Monitoreo y Alertas

- **Logs de Acceso**: Registro de todas las acciones importantes
- **Alertas de Seguridad**: Notificaciones automáticas de eventos críticos
  - `HIGH`: Intentos de login fallidos, accesos no autorizados
  - `MEDIUM`: Habilitación de MFA, cambios de configuración
  - `LOW`: Nuevos registros, acciones rutinarias
- **Dashboard en Tiempo Real**: Estadísticas actualizadas del sistema

### Interfaz de Usuario

- **Diseño Responsivo**: Funciona en desktop y mobile
- **Navegación Intuitiva**: Rutas protegidas con redirecciones automáticas
- **Feedback Visual**: Mensajes de éxito, error y carga
- **Tema Moderno**: Diseño limpio y profesional

## Flujo de Usuario

1. **Registro**: El usuario se registra con username, email, contraseña y rol
2. **Login**: Inicia sesión con sus credenciales (y código MFA si está habilitado)
3. **Dashboard**: Ve el dashboard con estadísticas del sistema
4. **Perfil**: Puede ver su información y habilitar MFA
5. **Gestión** (Admin): Los administradores pueden ver todos los usuarios
6. **Monitoreo** (Admin/Auditor): Pueden ver logs y alertas de seguridad
7. **Logout**: Cierra sesión de forma segura

## Desarrollo

### Agregar Nuevas Características

#### Backend (FastAPI)

1. Define el modelo Pydantic en `main.py`:
```python
class NewModel(BaseModel):
    field1: str
    field2: int
```

2. Crea el endpoint:
```python
@app.post("/api/new-endpoint", tags=["Category"])
async def new_endpoint(data: NewModel):
    # Lógica del endpoint
    return {"message": "Success"}
```

#### Frontend (React)

1. Crea un nuevo servicio en `services/api.js`:
```javascript
export const newService = {
  doSomething: async () => {
    const response = await api.post('/new-endpoint', data);
    return response.data;
  }
};
```

2. Usa el servicio en un componente:
```javascript
import { newService } from '../services/api';

const MyComponent = () => {
  const handleAction = async () => {
    const result = await newService.doSomething();
  };
};
```

### Variables de Entorno

Crea un archivo `.env` en la carpeta `backend` basado en `.env.example`:

```env
SECRET_KEY=tu-clave-secreta-muy-segura
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=30
```

## Seguridad

### Mejores Prácticas Implementadas

- ✅ Contraseñas hasheadas (nunca en texto plano)
- ✅ Tokens JWT con expiración
- ✅ Validación de entrada con Pydantic
- ✅ CORS configurado correctamente
- ✅ Rutas protegidas con middleware
- ✅ Logging de accesos y eventos
- ✅ Sistema de alertas automáticas

### Recomendaciones para Producción

1. **Cambiar la SECRET_KEY**: Usa una clave aleatoria y segura
2. **HTTPS**: Implementa SSL/TLS en producción
3. **Base de Datos Real**: Migra de memoria a PostgreSQL/MySQL
4. **MFA Real**: Implementa TOTP con pyotp
5. **Rate Limiting**: Limita peticiones para prevenir ataques
6. **Variables de Entorno**: No hardcodees secretos en el código
7. **Logs Persistentes**: Guarda logs en archivos o base de datos
8. **Monitoreo**: Implementa herramientas de monitoreo (Sentry, New Relic)

## Solución de Problemas

### El backend no inicia

```bash
# Verifica que las dependencias estén instaladas
pip install -r requirements.txt

# Verifica que el puerto 8000 esté libre
# En Windows
netstat -ano | findstr :8000

# En Linux/Mac
lsof -i :8000
```

### El frontend no inicia

```bash
# Limpia caché y reinstala dependencias
rm -rf node_modules package-lock.json
npm install

# Verifica que el puerto 3000 esté libre
```

### Error de CORS

Verifica que el backend tenga configurado el origen correcto en `main.py`:
```python
allow_origins=["http://localhost:3000"]
```

### Token expirado

Los tokens JWT expiran después de 30 minutos. Cierra sesión y vuelve a iniciar sesión.

## Contribución

Este proyecto es funcional y está listo para ser extendido. Algunas ideas de mejoras:

- Implementar recuperación de contraseña
- Agregar más roles personalizados
- Implementar paginación en tablas
- Agregar filtros avanzados
- Implementar gráficos con Chart.js
- Agregar tests unitarios y de integración
- Implementar WebSockets para actualizaciones en tiempo real

## Licencia

Este proyecto es de código abierto y está disponible para uso educativo y comercial.

## Soporte

Para reportar bugs o solicitar características:
1. Revisa la documentación de Swagger en `/api/docs`
2. Verifica los logs del backend
3. Revisa la consola del navegador para errores del frontend

---

**Desarrollado con FastAPI y React**

¡Disfruta del sistema de seguridad! 🔒
