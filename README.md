# API de Gestión de Usuarios

Una API completa para la gestión de usuarios con operaciones CRUD, autenticación mediante tokens JWT y generación de estadísticas detalladas.

## 🚀 Características Principales

### ✅ Operaciones CRUD Completas
- **Crear usuarios**: Registro con validación de datos
- **Leer usuarios**: Obtener todos los usuarios o por ID específico
- **Actualizar usuarios**: Modificar información existente
- **Eliminar usuarios**: Eliminación lógica (soft delete)

### 🔐 Sistema de Autenticación Robusto
- **Tokens JWT**: Autenticación segura con JSON Web Tokens
- **Expiración configurable**: Por defecto 5 minutos, ajustable según necesidades
- **Renovación de tokens**: Capacidad de extender sesiones válidas
- **Invalidación**: Logout individual o masivo de todas las sesiones

## 📋 Requisitos

- **Node.js**: v14 o superior
- **npm**: v6 o superior
- **SQLite3**: Base de datos incluida

## 🛠️ Instalación

1. **Clonar o descargar** los archivos del proyecto
2. **Instalar dependencias**:
   ```bash
   npm install
   ```
3. **Iniciar la aplicación**:
   ```bash
   npm start
   ```
   O para desarrollo con recarga automática:
   ```bash
   npm run dev
   ```

## 🌐 Endpoints de la API

### 👥 Gestión de Usuarios (`/api/usuarios`)

| Método | Endpoint | Descripción | Autenticación |
|--------|----------|-------------|---------------|
| `POST` | `/api/usuarios` | Crear nuevo usuario | ✅ |
| `GET` | `/api/usuarios` | Obtener todos los usuarios | ✅ |
| `GET` | `/api/usuarios/:id` | Obtener usuario por ID | ✅ |
| `PUT` | `/api/usuarios/:id` | Actualizar usuario | ✅ |
| `DELETE` | `/api/usuarios/:id` | Eliminar usuario | ✅ |

### 🔐 Autenticación (`/api/auth`)

| Método | Endpoint | Descripción | Autenticación |
|--------|----------|-------------|---------------|
| `POST` | `/api/auth/login` | Iniciar sesión | ✅ |
| `POST` | `/api/auth/logout` | Cerrar sesión | ✅ |
| `GET` | `/api/auth/perfil` | Obtener perfil del usuario | ✅ |
| `POST` | `/api/auth/renovar` | Renovar token de acceso | ✅ |
| `GET` | `/api/auth/token/info` | Información del token actual | ✅ |
| `POST` | `/api/auth/token/invalidar-todos` | Invalidar todos los tokens | ✅ |
| `POST` | `/api/auth/configurar-expiracion` | Configurar tiempo de expiración | ✅ |
| `GET` | `/api/auth/configuracion` | Obtener configuración actual | ✅ |

## 📝 Ejemplos de Uso

### Crear un Usuario
```bash
curl -X POST http://localhost:3000/api/usuarios \
  -H "Content-Type: application/json" \
  -d '{
    "nombre": "Juan Pérez",
    "email": "juan@ejemplo.com",
    "password": "mipassword123",
    "telefono": "123456789",
    "direccion": "Calle Principal 123",
    "genero": "M"
  }'
```

### Iniciar Sesión
```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "juan@ejemplo.com",
    "password": "mipassword123"
  }'
```

### Obtener Usuarios (con autenticación)
```bash
curl -X GET http://localhost:3000/api/usuarios \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

### Obtener Estadísticas
```bash
curl -X GET http://localhost:3000/api/estadisticas \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

## 🔧 Configuración

### Variables de Entorno

| Variable | Descripción | Valor por defecto |
|----------|-------------|-------------------|
| `PORT` | Puerto del servidor | `3000` |
| `JWT_SECRET` | Clave secreta para JWT | _(predefinida)_ |
| `TOKEN_EXPIRATION` | Expiración del token en minutos | `5` |

### Configuración de Tokens

La expiración de tokens se puede configurar dinámicamente:

```bash
curl -X POST http://localhost:3000/api/auth/configurar-expiracion \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"minutos": 60}'
```

## 🚀 Scripts Disponibles

- `npm start`: Iniciar servidor en producción
- `npm run dev`: Iniciar servidor en modo desarrollo (nodemon)
- `npm test`: Ejecutar pruebas (Jest)