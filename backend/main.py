"""
Sistema de Gestión de Seguridad Avanzada - Backend API
FastAPI con autenticación JWT, MFA, y monitoreo de accesos
"""

from fastapi import FastAPI, HTTPException, Depends, status, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from pydantic import BaseModel, EmailStr, Field
from typing import Optional, List
from datetime import datetime, timedelta
from enum import Enum
import hashlib
import secrets
import json
import jwt

# Configuración
SECRET_KEY = "clave"
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 30

# Inicializar FastAPI
app = FastAPI(
    title="Sistema de Gestión de Seguridad Avanzada",
    description="API REST con autenticación multifactor y monitoreo de accesos",
    version="1.0.0",
    docs_url="/api/docs",
    openapi_url="/api/openapi.json"
)

# Configurar CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Esquema de seguridad
security = HTTPBearer()

class UserRole(str, Enum):
    """Roles de usuario en el sistema"""
    ADMIN = "ADMIN"
    USER = "USER"
    AUDITOR = "AUDITOR"

class User(BaseModel):
    """Modelo de usuario completo"""
    id: int
    username: str
    email: EmailStr
    role: UserRole
    mfa_enabled: bool = False
    created_at: datetime

class UserCreate(BaseModel):
    """Modelo para crear un nuevo usuario"""
    username: str = Field(..., min_length=3, max_length=50)
    email: EmailStr
    password: str = Field(..., min_length=6)
    role: UserRole = UserRole.USER

class UserLogin(BaseModel):
    """Modelo para login de usuario"""
    username: str
    password: str
    mfa_code: Optional[str] = None

class Token(BaseModel):
    """Modelo de respuesta de token"""
    access_token: str
    token_type: str
    user: User

class AccessLog(BaseModel):
    """Modelo de log de acceso"""
    id: int
    user_id: int
    action: str
    ip_address: str
    timestamp: datetime
    success: bool

class SecurityAlert(BaseModel):
    """Modelo de alerta de seguridad"""
    id: int
    severity: str 
    message: str
    user_id: Optional[int] = None
    timestamp: datetime
    resolved: bool = False

class MFAResponse(BaseModel):
    """Respuesta al habilitar MFA"""
    mfa_secret: str
    qr_url: str
    message: str

class DashboardStats(BaseModel):
    """Estadísticas del dashboard"""
    total_users: int
    active_alerts: int
    total_logs: int
    failed_logins: int
    mfa_users: int

# ==================== BASE DE DATOS (Simulada en memoria) ====================

fake_users_db = {}  # {user_id: {user_data}}
fake_access_logs = []
fake_alerts = []
mfa_secrets = {}  # {user_id: mfa_secret}
next_user_id = 1
next_log_id = 1
next_alert_id = 1

# ==================== FUNCIONES AUXILIARES ====================

def hash_password(password: str) -> str:
    """Hash de contraseña usando SHA256"""
    return hashlib.sha256(password.encode()).hexdigest()

def verify_password(plain_password: str, hashed_password: str) -> bool:
    """Verificar contraseña hasheada"""
    return hash_password(plain_password) == hashed_password

def create_access_token(data: dict) -> str:
    """Crear token JWT con expiración"""
    to_encode = data.copy()
    expire = datetime.utcnow() + timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    to_encode.update({"exp": expire})
    encoded_jwt = jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)
    return encoded_jwt

def verify_token(credentials: HTTPAuthorizationCredentials = Depends(security)) -> dict:
    """Verificar y decodificar token JWT"""
    try:
        token = credentials.credentials
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        user_id = payload.get("user_id")
        if user_id is None:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Token inválido"
            )
        return payload
    except jwt.ExpiredSignatureError:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Token expirado"
        )
    except jwt.JWTError:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="No se pudo validar el token"
        )

def generate_mfa_secret() -> str:
    """Generar secreto para MFA"""
    return secrets.token_urlsafe(32)

def verify_mfa_code(secret: str, code: str) -> bool:
    """Verificar código MFA (simulado - en producción usar pyotp)"""
    # Simplificación: acepta cualquier código de 6 dígitos para demostración
    return len(code) == 6 and code.isdigit()

def log_access(user_id: int, action: str, ip: str, success: bool):
    """Registrar acceso en el log"""
    global next_log_id
    log = {
        "id": next_log_id,
        "user_id": user_id,
        "action": action,
        "ip_address": ip,
        "timestamp": datetime.utcnow(),
        "success": success
    }
    fake_access_logs.append(log)
    next_log_id += 1

    # Crear alerta si hay intentos fallidos
    if not success and "login" in action.lower():
        create_alert("HIGH", f"Intento de login fallido para usuario {user_id}", user_id)

def create_alert(severity: str, message: str, user_id: Optional[int] = None):
    """Crear una alerta de seguridad"""
    global next_alert_id
    alert = {
        "id": next_alert_id,
        "severity": severity,
        "message": message,
        "user_id": user_id,
        "timestamp": datetime.utcnow(),
        "resolved": False
    }
    fake_alerts.append(alert)
    next_alert_id += 1

def get_current_user(payload: dict = Depends(verify_token)) -> User:
    """Obtener usuario actual desde el token"""
    user_id = payload.get("user_id")
    if user_id not in fake_users_db:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Usuario no encontrado"
        )
    user_data = fake_users_db[user_id]
    return User(**user_data)

def require_admin(current_user: User = Depends(get_current_user)) -> User:
    """Verificar que el usuario sea admin"""
    if current_user.role != UserRole.ADMIN:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Se requieren permisos de administrador"
        )
    return current_user

def require_admin_or_auditor(current_user: User = Depends(get_current_user)) -> User:
    """Verificar que el usuario sea admin o auditor"""
    if current_user.role not in [UserRole.ADMIN, UserRole.AUDITOR]:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Se requieren permisos de administrador o auditor"
        )
    return current_user

# ==================== ENDPOINTS - AUTENTICACIÓN ====================

@app.post("/api/auth/register", response_model=User, tags=["Autenticación"], status_code=status.HTTP_201_CREATED)
async def register(user_create: UserCreate, request: Request):
    """
    Registrar un nuevo usuario en el sistema

    - **username**: Nombre de usuario único (3-50 caracteres)
    - **email**: Email válido del usuario
    - **password**: Contraseña (mínimo 6 caracteres)
    - **role**: Rol del usuario (ADMIN, USER, AUDITOR)
    """
    global next_user_id

    # Verificar si el usuario ya existe
    for user_data in fake_users_db.values():
        if user_data["username"] == user_create.username:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="El nombre de usuario ya existe"
            )
        if user_data["email"] == user_create.email:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="El email ya está registrado"
            )

    # Crear nuevo usuario
    user_id = next_user_id
    hashed_password = hash_password(user_create.password)

    user_data = {
        "id": user_id,
        "username": user_create.username,
        "email": user_create.email,
        "password": hashed_password,
        "role": user_create.role,
        "mfa_enabled": False,
        "created_at": datetime.utcnow()
    }

    fake_users_db[user_id] = user_data
    next_user_id += 1

    # Log del registro
    client_ip = request.client.host if request.client else "unknown"
    log_access(user_id, "Usuario registrado", client_ip, True)

    # Crear alerta de nuevo usuario
    create_alert("LOW", f"Nuevo usuario registrado: {user_create.username}", user_id)

    return User(**user_data)

@app.post("/api/auth/login", response_model=Token, tags=["Autenticación"])
async def login(user_login: UserLogin, request: Request):
    """
    Iniciar sesión en el sistema

    - **username**: Nombre de usuario
    - **password**: Contraseña
    - **mfa_code**: Código MFA (opcional, requerido si MFA está habilitado)
    """
    client_ip = request.client.host if request.client else "unknown"

    # Buscar usuario por username
    user_found = None
    for user_id, user_data in fake_users_db.items():
        if user_data["username"] == user_login.username:
            user_found = user_data
            break

    if not user_found:
        log_access(0, f"Intento de login fallido: usuario {user_login.username} no existe", client_ip, False)
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Credenciales inválidas"
        )

    # Verificar contraseña
    if not verify_password(user_login.password, user_found["password"]):
        log_access(user_found["id"], "Intento de login fallido: contraseña incorrecta", client_ip, False)
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Credenciales inválidas"
        )

    # Verificar MFA si está habilitado
    if user_found["mfa_enabled"]:
        if not user_login.mfa_code:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Se requiere código MFA",
                headers={"X-MFA-Required": "true"}
            )

        user_id = user_found["id"]
        if user_id not in mfa_secrets:
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail="Error en configuración MFA"
            )

        if not verify_mfa_code(mfa_secrets[user_id], user_login.mfa_code):
            log_access(user_id, "Login fallido: código MFA inválido", client_ip, False)
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Código MFA inválido"
            )

    # Crear token
    token_data = {"user_id": user_found["id"], "username": user_found["username"]}
    access_token = create_access_token(token_data)

    # Log del login exitoso
    log_access(user_found["id"], "Login exitoso", client_ip, True)

    return Token(
        access_token=access_token,
        token_type="bearer",
        user=User(**user_found)
    )

@app.post("/api/auth/enable-mfa", response_model=MFAResponse, tags=["Autenticación"])
async def enable_mfa(current_user: User = Depends(get_current_user)):
    """
    Habilitar autenticación multifactor (MFA) para el usuario actual

    Retorna un secreto MFA y URL para generar QR code
    """
    user_id = current_user.id

    # Generar secreto MFA
    mfa_secret = generate_mfa_secret()
    mfa_secrets[user_id] = mfa_secret

    # Actualizar usuario
    fake_users_db[user_id]["mfa_enabled"] = True

    # Crear URL para QR (en producción usar pyotp)
    qr_url = f"otpauth://totp/SecurityApp:{current_user.username}?secret={mfa_secret}&issuer=SecurityApp"

    # Log de habilitación MFA
    log_access(user_id, "MFA habilitado", "system", True)
    create_alert("MEDIUM", f"Usuario {current_user.username} habilitó MFA", user_id)

    return MFAResponse(
        mfa_secret=mfa_secret,
        qr_url=qr_url,
        message="MFA habilitado exitosamente. Usa el secreto o QR con tu app de autenticación."
    )

# ==================== ENDPOINTS - USUARIOS ====================

@app.get("/api/users/me", response_model=User, tags=["Usuarios"])
async def get_current_user_info(current_user: User = Depends(get_current_user)):
    """
    Obtener información del usuario actual autenticado
    """
    return current_user

@app.get("/api/users", response_model=List[User], tags=["Usuarios"])
async def get_all_users(current_user: User = Depends(require_admin)):
    """
    Obtener lista de todos los usuarios (solo administradores)
    """
    users = [User(**user_data) for user_data in fake_users_db.values()]
    return users

# ==================== ENDPOINTS - MONITOREO ====================

@app.get("/api/logs", response_model=List[AccessLog], tags=["Monitoreo"])
async def get_access_logs(
    limit: int = 50,
    current_user: User = Depends(require_admin_or_auditor)
):
    """
    Obtener logs de acceso del sistema (admin y auditor)

    - **limit**: Número máximo de logs a retornar (default: 50)
    """
    # Retornar logs más recientes primero
    logs = sorted(fake_access_logs, key=lambda x: x["timestamp"], reverse=True)
    limited_logs = logs[:limit]
    return [AccessLog(**log) for log in limited_logs]

@app.get("/api/alerts", response_model=List[SecurityAlert], tags=["Monitoreo"])
async def get_security_alerts(
    resolved: Optional[bool] = None,
    current_user: User = Depends(require_admin_or_auditor)
):
    """
    Obtener alertas de seguridad (admin y auditor)

    - **resolved**: Filtrar por estado resuelto (true/false, opcional)
    """
    alerts = fake_alerts

    # Filtrar por estado resuelto si se especifica
    if resolved is not None:
        alerts = [alert for alert in alerts if alert["resolved"] == resolved]

    # Retornar alertas más recientes primero
    alerts = sorted(alerts, key=lambda x: x["timestamp"], reverse=True)
    return [SecurityAlert(**alert) for alert in alerts]

@app.put("/api/alerts/{alert_id}/resolve", response_model=SecurityAlert, tags=["Monitoreo"])
async def resolve_alert(alert_id: int, current_user: User = Depends(require_admin)):
    """
    Resolver una alerta de seguridad (solo admin)

    - **alert_id**: ID de la alerta a resolver
    """
    # Buscar la alerta
    alert_found = None
    for alert in fake_alerts:
        if alert["id"] == alert_id:
            alert_found = alert
            break

    if not alert_found:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Alerta no encontrada"
        )

    # Marcar como resuelta
    alert_found["resolved"] = True

    # Log de resolución
    log_access(current_user.id, f"Alerta {alert_id} resuelta", "system", True)

    return SecurityAlert(**alert_found)

# ==================== ENDPOINTS - DASHBOARD ====================

@app.get("/api/dashboard/stats", response_model=DashboardStats, tags=["Dashboard"])
async def get_dashboard_stats(current_user: User = Depends(get_current_user)):
    """
    Obtener estadísticas del sistema para el dashboard

    Retorna:
    - Total de usuarios
    - Alertas activas (no resueltas)
    - Total de logs
    - Intentos de login fallidos
    - Usuarios con MFA habilitado
    """
    total_users = len(fake_users_db)
    active_alerts = len([alert for alert in fake_alerts if not alert["resolved"]])
    total_logs = len(fake_access_logs)
    failed_logins = len([log for log in fake_access_logs if not log["success"] and "login" in log["action"].lower()])
    mfa_users = len([user for user in fake_users_db.values() if user["mfa_enabled"]])

    return DashboardStats(
        total_users=total_users,
        active_alerts=active_alerts,
        total_logs=total_logs,
        failed_logins=failed_logins,
        mfa_users=mfa_users
    )

# ==================== ENDPOINT RAÍZ ====================

@app.get("/", tags=["General"])
async def root():
    """Endpoint raíz de la API"""
    return {
        "message": "Sistema de Gestión de Seguridad Avanzada API",
        "version": "1.0.0",
        "docs": "/api/docs",
        "status": "active"
    }

@app.get("/api/health", tags=["General"])
async def health_check():
    """Verificar el estado de la API"""
    return {
        "status": "healthy",
        "timestamp": datetime.utcnow(),
        "users": len(fake_users_db),
        "logs": len(fake_access_logs),
        "alerts": len(fake_alerts)
    }

# ==================== INICIALIZACIÓN ====================

# Crear usuario admin por defecto
if __name__ == "__main__":
    import uvicorn

    # Crear usuario admin inicial
    admin_data = {
        "id": next_user_id,
        "username": "admin",
        "email": "admin@security.com",
        "password": hash_password("admin123"),
        "role": UserRole.ADMIN,
        "mfa_enabled": False,
        "created_at": datetime.utcnow()
    }
    fake_users_db[next_user_id] = admin_data
    next_user_id += 1

    # Crear usuario regular inicial
    user_data = {
        "id": next_user_id,
        "username": "usuario",
        "email": "usuario@security.com",
        "password": hash_password("usuario123"),
        "role": UserRole.USER,
        "mfa_enabled": False,
        "created_at": datetime.utcnow()
    }
    fake_users_db[next_user_id] = user_data
    next_user_id += 1

    # Crear auditor inicial
    auditor_data = {
        "id": next_user_id,
        "username": "auditor",
        "email": "auditor@security.com",
        "password": hash_password("auditor123"),
        "role": UserRole.AUDITOR,
        "mfa_enabled": False,
        "created_at": datetime.utcnow()
    }
    fake_users_db[next_user_id] = auditor_data
    next_user_id += 1

    # Crear algunos logs iniciales
    log_access(1, "Sistema iniciado", "127.0.0.1", True)
    log_access(2, "Usuario creado", "127.0.0.1", True)

    # Crear alertas iniciales
    create_alert("LOW", "Sistema iniciado correctamente", None)

    print("🚀 Servidor iniciando en http://localhost:8000")
    print("📚 Documentación disponible en http://localhost:8000/api/docs")
    print("👤 Usuario admin: admin / admin123")
    print("👤 Usuario regular: usuario / usuario123")
    print("👤 Auditor: auditor / auditor123")

    uvicorn.run(app, host="0.0.0.0", port=8000)
