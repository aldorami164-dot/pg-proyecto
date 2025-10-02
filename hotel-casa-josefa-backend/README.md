# Hotel Casa Josefa - Backend API

## Descripción

Backend completo para el sistema de gestión hotelera **Hotel Casa Josefa**, desarrollado con **Node.js**, **Express** y **PostgreSQL** (Supabase). Incluye autenticación JWT, gestión completa de reservas, huéspedes, habitaciones y funcionalidades de check-in/check-out.

## Tecnologías Utilizadas

- **Node.js** v22.13.0
- **Express.js** - Framework web
- **PostgreSQL** - Base de datos (Supabase)
- **JWT** - Autenticación y autorización
- **bcrypt** - Encriptación de contraseñas
- **express-validator** - Validación de datos
- **QRCode** - Generación de códigos QR
- **Helmet** - Seguridad HTTP
- **CORS** - Control de acceso
- **Rate Limiting** - Limitación de peticiones

## Estructura del Proyecto

```
src/
├── configuracion/          # Configuración de BD y variables
│   ├── db.js              # Conexión PostgreSQL
│   └── env.js             # Variables de entorno
├── controladores/         # Lógica de negocio
├── middlewares/           # Middlewares personalizados
├── modelos/              # Modelos de datos
├── rutas/                # Definición de rutas
├── esquemas/             # Validaciones con express-validator
├── utilidades/           # Utilidades (JWT, bcrypt, QR, logger)
├── app.js                # Configuración de Express
└── servidor.js           # Punto de entrada
```

## Instalación y Configuración

### 1. Clonar e instalar dependencias

```bash
git clone <repository>
cd hotel-casa-josefa-backend
npm install
```

### 2. Configurar variables de entorno

Crear archivo `.env` con:

```env
# Configuración del servidor
PORT=3001
NODE_ENV=development

# Configuración de Supabase
SUPABASE_URL=https://mxdepkjatymnjwumagsv.supabase.co
SUPABASE_ANON_KEY=your_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key

# Configuración de la base de datos PostgreSQL
DB_HOST=aws-1-us-east-2.pooler.supabase.com
DB_PORT=6543
DB_NAME=postgres
DB_USER=postgres.mxdepkjatymnjwumagsv
DB_PASSWORD=your_password

# JWT Secret
JWT_SECRET=your_jwt_secret

# Configuración CORS
FRONTEND_URL=http://localhost:5173
```

### 3. Ejecutar el servidor

```bash
# Desarrollo
npm run dev

# Producción
npm start
```

El servidor estará disponible en `http://localhost:3001`

## Autenticación

La API utiliza **JWT (JSON Web Tokens)** para autenticación. Todos los endpoints protegidos requieren el header:

```
Authorization: Bearer <token>
```

### Roles de usuario:
- **administrador**: Acceso completo a todas las funcionalidades
- **recepcion**: Acceso a operaciones de recepción (reservas, check-in/out, huéspedes)

## Endpoints de la API

### 🔐 Autenticación (`/auth`)

| Método | Endpoint | Descripción | Acceso |
|--------|----------|-------------|---------|
| POST | `/auth/login` | Iniciar sesión | Público |
| POST | `/auth/cambiar-password` | Cambiar contraseña | Privado |
| GET | `/auth/verificar-token` | Verificar token válido | Privado |

### 👥 Usuarios (`/usuarios`)

| Método | Endpoint | Descripción | Acceso |
|--------|----------|-------------|---------|
| GET | `/usuarios` | Listar usuarios (paginado) | Admin |
| GET | `/usuarios/:id` | Obtener usuario por ID | Admin |
| POST | `/usuarios` | Crear usuario | Admin |
| PUT | `/usuarios/:id` | Actualizar usuario | Admin |
| PATCH | `/usuarios/:id/activar` | Activar usuario | Admin |
| PATCH | `/usuarios/:id/desactivar` | Desactivar usuario | Admin |

### 🏷️ Roles (`/roles`)

| Método | Endpoint | Descripción | Acceso |
|--------|----------|-------------|---------|
| GET | `/roles` | Listar roles | Recepción/Admin |
| GET | `/roles/estadisticas` | Estadísticas de roles | Admin |

### 🏠 Tipos de Habitación (`/tipos-habitacion`)

| Método | Endpoint | Descripción | Acceso |
|--------|----------|-------------|---------|
| GET | `/tipos-habitacion` | Listar tipos | Recepción/Admin |
| GET | `/tipos-habitacion/:id` | Obtener por ID | Recepción/Admin |
| POST | `/tipos-habitacion` | Crear tipo | Admin |
| PUT | `/tipos-habitacion/:id` | Actualizar tipo | Admin |
| PATCH | `/tipos-habitacion/:id/activar` | Activar tipo | Admin |
| PATCH | `/tipos-habitacion/:id/desactivar` | Desactivar tipo | Admin |

### 🛏️ Habitaciones (`/habitaciones`)

| Método | Endpoint | Descripción | Acceso |
|--------|----------|-------------|---------|
| GET | `/habitaciones` | Listar habitaciones (filtros) | Recepción/Admin |
| GET | `/habitaciones/ocupacion` | Vista de ocupación | Recepción/Admin |
| GET | `/habitaciones/:id` | Obtener por ID | Recepción/Admin |
| POST | `/habitaciones` | Crear habitación | Admin |
| PUT | `/habitaciones/:id` | Actualizar habitación | Admin |
| PATCH | `/habitaciones/:id/estado` | Cambiar estado | Recepción/Admin |
| POST | `/habitaciones/:id/generar-qr` | Generar código QR | Recepción/Admin |
| PATCH | `/habitaciones/:id/activar` | Activar habitación | Admin |
| PATCH | `/habitaciones/:id/desactivar` | Desactivar habitación | Admin |

### 👤 Huéspedes (`/huespedes`)

| Método | Endpoint | Descripción | Acceso |
|--------|----------|-------------|---------|
| GET | `/huespedes` | Listar huéspedes (paginado) | Recepción/Admin |
| GET | `/huespedes/:id` | Obtener por ID | Recepción/Admin |
| GET | `/huespedes/:id/historial` | Historial de reservas | Recepción/Admin |
| GET | `/huespedes/documento/:documento` | Buscar por documento | Recepción/Admin |
| POST | `/huespedes` | Crear huésped | Recepción/Admin |
| PUT | `/huespedes/:id` | Actualizar huésped | Recepción/Admin |
| DELETE | `/huespedes/:id` | Eliminar huésped | Admin |

### 📅 Reservas (`/reservas`)

| Método | Endpoint | Descripción | Acceso |
|--------|----------|-------------|---------|
| GET | `/reservas` | Listar reservas (filtros) | Recepción/Admin |
| GET | `/reservas/estados` | Estados disponibles | Recepción/Admin |
| GET | `/reservas/por-fecha` | Reservas por fecha | Recepción/Admin |
| GET | `/reservas/:id` | Obtener por ID | Recepción/Admin |
| GET | `/reservas/codigo/:codigo` | Obtener por código | Recepción/Admin |
| POST | `/reservas` | Crear reserva | Recepción/Admin |
| PUT | `/reservas/:id` | Actualizar reserva | Recepción/Admin |
| PATCH | `/reservas/:id/cancelar` | Cancelar reserva | Recepción/Admin |

### 🎯 Experiencias Turísticas (`/experiencias`)

| Método | Endpoint | Descripción | Acceso |
|--------|----------|-------------|---------|
| GET | `/experiencias` | Listar experiencias | Recepción/Admin |
| GET | `/experiencias/destacadas` | Experiencias destacadas | Público/Privado |
| GET | `/experiencias/categorias` | Categorías disponibles | Recepción/Admin |
| GET | `/experiencias/:id` | Obtener por ID | Recepción/Admin |
| POST | `/experiencias` | Crear experiencia | Admin |
| PUT | `/experiencias/:id` | Actualizar experiencia | Admin |
| PATCH | `/experiencias/:id/disponibilidad` | Cambiar disponibilidad | Admin |
| PATCH | `/experiencias/:id/destacado` | Cambiar destacado | Admin |
| DELETE | `/experiencias/:id` | Eliminar experiencia | Admin |

### 💬 Retroalimentación (`/retroalimentacion`)

| Método | Endpoint | Descripción | Acceso |
|--------|----------|-------------|---------|
| GET | `/retroalimentacion` | Listar retroalimentación | Admin |
| GET | `/retroalimentacion/:id` | Obtener por ID | Admin |
| GET | `/retroalimentacion/habitacion/:id` | Por habitación | Recepción/Admin |
| POST | `/retroalimentacion` | Crear retroalimentación | **Público** |
| PATCH | `/retroalimentacion/:id/responder` | Responder | Admin |
| DELETE | `/retroalimentacion/:id` | Eliminar | Admin |

### 🏨 Check-in/Check-out (`/checkin`)

| Método | Endpoint | Descripción | Acceso |
|--------|----------|-------------|---------|
| GET | `/checkin/pendientes-checkin` | Pendientes check-in | Recepción/Admin |
| GET | `/checkin/pendientes-checkout` | Pendientes check-out | Recepción/Admin |
| GET | `/checkin/huespedes-activos` | Huéspedes en hotel | Recepción/Admin |
| GET | `/checkin/estadisticas` | Estadísticas del día | Recepción/Admin |
| GET | `/checkin/resumen-dia` | Dashboard completo | Recepción/Admin |
| POST | `/checkin/:id/checkin` | Realizar check-in | Recepción/Admin |
| POST | `/checkin/:id/checkout` | Realizar check-out | Recepción/Admin |

## Características Especiales

### 🔒 Seguridad
- **Rate Limiting**: Limitación de peticiones por IP
- **CORS**: Configurado para frontend específico
- **Helmet**: Headers de seguridad HTTP
- **Validación robusta**: express-validator en todos los endpoints
- **Sanitización**: Limpieza automática de datos de entrada

### 📊 Funcionalidades Avanzadas
- **Paginación**: Todos los listados incluyen paginación
- **Búsqueda**: Filtros de búsqueda en texto
- **Transacciones**: Operaciones críticas con transacciones de BD
- **Logging**: Registro completo de operaciones con Winston
- **QR Codes**: Generación automática para habitaciones

### 💰 Cálculos Automáticos
- **Precio total de reservas**: Calculado automáticamente por trigger en BD
- **No enviar precio_total** desde la API - se calcula en base de datos

### 🎨 Frontend QR
- Endpoint público para retroalimentación
- Experiencias destacadas sin autenticación
- Preparado para plataforma QR de huéspedes

## Códigos de Error

| Código | Descripción |
|--------|-------------|
| 400 | Bad Request - Datos inválidos |
| 401 | Unauthorized - Token requerido/inválido |
| 403 | Forbidden - Sin permisos |
| 404 | Not Found - Recurso no encontrado |
| 409 | Conflict - Conflicto de datos (duplicados) |
| 429 | Too Many Requests - Rate limit excedido |
| 500 | Internal Server Error - Error del servidor |

## Ejemplos de Uso

### Autenticación

```bash
# Login
curl -X POST http://localhost:3001/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username": "admin", "password": "password123"}'

# Respuesta
{
  "mensaje": "Login exitoso",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "usuario": {
    "id": 1,
    "username": "admin",
    "nombre": "Administrador",
    "rol": "administrador"
  }
}
```

### Crear Reserva

```bash
curl -X POST http://localhost:3001/reservas \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{
    "huesped_id": 1,
    "habitacion_id": 1,
    "fecha_checkin": "2024-01-15",
    "fecha_checkout": "2024-01-18",
    "numero_adultos": 2,
    "numero_ninos": 1,
    "canal_reserva": "web"
  }'
```

### Check-in

```bash
curl -X POST http://localhost:3001/checkin/1/checkin \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{
    "notas_checkin": "Llegada puntual, todo en orden",
    "numero_personas_real": 3
  }'
```

## Estado del Proyecto

### ✅ Completado
- [x] Configuración del proyecto y conexión a BD
- [x] Sistema de autenticación JWT
- [x] CRUD completo de usuarios y roles
- [x] CRUD completo de tipos de habitación y habitaciones
- [x] CRUD completo de huéspedes
- [x] CRUD completo de reservas
- [x] CRUD completo de experiencias turísticas
- [x] Sistema de retroalimentación
- [x] Funcionalidades de check-in y check-out
- [x] Validaciones y seguridad
- [x] Logging y manejo de errores
- [x] Documentación de API

### 🔄 Próximas Fases
- [ ] Frontend Administrativo (React)
- [ ] Plataforma QR para huéspedes
- [ ] Reportes y analytics
- [ ] Notificaciones automáticas
- [ ] Integración con servicios externos

## Contribución

Este proyecto fue desarrollado siguiendo las mejores prácticas de desarrollo backend:

- **Arquitectura modular** con separación de responsabilidades
- **Código limpio** y bien documentado
- **Validaciones robustas** en todos los niveles
- **Manejo de errores** centralizado
- **Logging** completo para debugging
- **Seguridad** implementada desde el diseño

---

**Desarrollado por:** Manus AI  
**Versión:** 1.0.0  
**Fecha:** Septiembre 2024
