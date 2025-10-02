# 🏨 Hotel Casa Josefa - Frontend

Frontend administrativo y plataforma de huéspedes para el sistema de gestión hotelera Hotel Casa Josefa.

## 🚀 Tecnologías Utilizadas

- **React 19** - Biblioteca de interfaz de usuario
- **Vite** - Herramienta de construcción rápida
- **Tailwind CSS** - Framework de CSS utilitario
- **React Router DOM** - Enrutamiento de aplicaciones
- **Axios** - Cliente HTTP para API
- **Lucide React** - Iconos modernos

## 📁 Estructura del Proyecto

```
src/
├── componentes/          # Componentes reutilizables
├── contextos/           # Contextos de React (AuthContext)
├── paginas/            # Páginas principales de la aplicación
│   ├── Home.jsx        # Pantalla inicial
│   ├── SeleccionRol.jsx # Selección de rol administrativo
│   ├── Login.jsx       # Pantalla de login
│   ├── Dashboard.jsx   # Dashboard administrativo
│   └── PlataformaHuespedes.jsx # Plataforma para huéspedes
├── rutas/              # Configuración de rutas
├── servicios/          # Servicios para comunicación con API
│   ├── apiService.js   # Configuración de Axios
│   ├── authService.js  # Servicios de autenticación
│   ├── experienciasService.js # Servicios de experiencias turísticas
│   └── retroalimentacionService.js # Servicios de retroalimentación
├── App.jsx             # Componente principal
├── main.jsx           # Punto de entrada
└── index.css          # Estilos globales con Tailwind
```

## 🎯 Funcionalidades Implementadas

### Pantalla Inicial (Home)
- ✅ Selección entre Módulo Administrativo y Plataforma de Huéspedes
- ✅ Diseño moderno y responsive
- ✅ Navegación intuitiva

### Módulo Administrativo
- ✅ Selección de rol (Recepción/Administrador)
- ✅ Pantalla de login con validación
- ✅ Dashboard con estadísticas básicas
- ✅ Interfaz diferenciada por rol

### Plataforma de Huéspedes
- ✅ Guía turística con experiencias destacadas
- ✅ Servicios del hotel (lavandería, cocina, etc.)
- ✅ Formulario de retroalimentación
- ✅ Información de contacto

### Autenticación
- ✅ AuthContext para manejo de sesión JWT
- ✅ Persistencia de token en localStorage
- ✅ Verificación automática de token
- ✅ Logout y limpieza de sesión

### Servicios API
- ✅ Configuración de Axios con interceptores
- ✅ Manejo automático de tokens JWT
- ✅ Servicios para experiencias turísticas
- ✅ Servicios para retroalimentación
- ✅ Servicios de autenticación

## 🛠️ Instalación y Configuración

### 1. Instalar dependencias
```bash
npm install
```

### 2. Configurar variables de entorno
Crear archivo `.env` en la raíz del proyecto:
```env
VITE_API_URL=http://localhost:3001
```

### 3. Ejecutar en desarrollo
```bash
npm run dev
```

### 4. Construir para producción
```bash
npm run build
```

## 🔗 Integración con Backend

El frontend está configurado para comunicarse con el backend en `http://localhost:3001` y utiliza los siguientes endpoints:

### Autenticación
- `POST /auth/login` - Iniciar sesión
- `GET /auth/verificar-token` - Verificar token
- `PUT /auth/cambiar-password` - Cambiar contraseña

### Experiencias Turísticas
- `GET /experiencias/destacadas` - Obtener experiencias destacadas
- `GET /experiencias` - Listar todas las experiencias
- `GET /experiencias/categorias` - Obtener categorías

### Retroalimentación
- `POST /retroalimentacion` - Crear retroalimentación
- `GET /retroalimentacion` - Listar retroalimentación

## 🎨 Diseño y UX

- **Diseño Responsive**: Adaptable a dispositivos móviles y desktop
- **Paleta de Colores**: Azul primario, grises neutros, acentos verdes
- **Tipografía**: Inter como fuente principal
- **Iconos**: Lucide React para iconografía moderna
- **Componentes**: Reutilizables y consistentes

## 🔒 Seguridad

- **JWT**: Autenticación basada en tokens
- **Interceptores**: Manejo automático de tokens expirados
- **Validación**: Validación de formularios en frontend
- **CORS**: Configurado para comunicación segura con backend

## 📱 Navegación

### Flujo de Usuario Administrativo
1. Home → Seleccionar "Módulo Administrativo"
2. Seleccionar rol (Recepción/Administrador)
3. Login con credenciales
4. Dashboard con funcionalidades según rol

### Flujo de Usuario Huésped
1. Home → Seleccionar "Plataforma para Huéspedes"
2. Explorar experiencias turísticas
3. Solicitar servicios del hotel
4. Enviar retroalimentación

## 🚧 Próximas Fases

### Fase 2: Funcionalidades Administrativas Completas
- [ ] Gestión completa de habitaciones
- [ ] Gestión de reservas con calendario
- [ ] Check-in/Check-out visual
- [ ] Reportes exportables a PDF/Excel
- [ ] Gestión de huéspedes

### Fase 3: Funcionalidades Avanzadas
- [ ] Notificaciones en tiempo real
- [ ] Dashboard con gráficos interactivos
- [ ] Sistema de notificaciones push
- [ ] Integración con servicios externos

## 🐛 Solución de Problemas

### Error de CORS
Asegúrate de que el backend esté ejecutándose en `http://localhost:3001` y que CORS esté configurado correctamente.

### Error de Token
Si recibes errores 401, verifica que el token esté siendo enviado correctamente en los headers.

### Error de Conexión
Verifica que el backend esté ejecutándose y que la URL en `apiService.js` sea correcta.

## 📄 Licencia

Este proyecto es parte del sistema Hotel Casa Josefa desarrollado para fines educativos y comerciales.

---

**Desarrollado por:** Manus AI  
**Versión:** 1.0.0  
**Fecha:** Septiembre 2024