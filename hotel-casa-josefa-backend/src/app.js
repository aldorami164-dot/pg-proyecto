const express = require('express');
const helmet = require('helmet');
const morgan = require('morgan');
const { ejecutarConsulta } = require("./configuracion/db");


// Importar configuración
const { validarConfiguracion } = require('./configuracion/env');

// Importar middlewares
const { configurarCors } = require('./middlewares/cors');
const { limitadorGeneral } = require('./middlewares/rateLimit');
const { manejarErrores, rutaNoEncontrada } = require('./middlewares/errores');

// Importar rutas
const authRoutes = require('./rutas/auth.routes');
const usuariosRoutes = require('./rutas/usuarios.routes');
const rolesRoutes = require('./rutas/roles.routes');
const tiposHabitacionRoutes = require('./rutas/tiposHabitacion.routes');
const habitacionesRoutes = require('./rutas/habitaciones.routes');
const huespedesRoutes = require('./rutas/huespedes.routes');
const reservasRoutes = require('./rutas/reservas.routes');
const experienciasRoutes = require('./rutas/experienciasTuristicas.routes');
const retroalimentacionRoutes = require('./rutas/retroalimentacion.routes');
const checkinRoutes = require('./rutas/checkin.routes');

// Importar utilidades
const Logger = require('./utilidades/logger');

// Validar configuración al iniciar
validarConfiguracion();

// Crear aplicación Express
const app = express();

// Middlewares de seguridad
app.use(helmet({
  crossOriginResourcePolicy: { policy: "cross-origin" }
}));

// CORS
app.use(configurarCors);

// Rate limiting
app.use(limitadorGeneral);

// Logging
if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev'));
} else {
  app.use(morgan('combined'));
}

// Parseo de JSON
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Middleware para agregar información de request
app.use((req, res, next) => {
  req.timestamp = new Date().toISOString();
  next();
});

// Ruta de salud
app.get('/health', (req, res) => {
  res.json({
    status: 'OK',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    environment: process.env.NODE_ENV,
    version: '1.0.0'
  });
});


// ✅ Nueva ruta pública para probar conexión a BD
app.get('/test-db', async (req, res) => {
  try {
    const result = await ejecutarConsulta("SELECT NOW()");
    res.json({
      ok: true,
      mensaje: "Conexión a BD exitosa 🚀",
      horaServidor: result.rows[0].now,
    });
  } catch (error) {
    res.status(500).json({
      ok: false,
      error: error.message,
    });
  }
});


// Rutas de la API
app.use('/auth', authRoutes);
app.use('/usuarios', usuariosRoutes);
app.use('/roles', rolesRoutes);
app.use('/tipos-habitacion', tiposHabitacionRoutes);
app.use('/habitaciones', habitacionesRoutes);
app.use('/huespedes', huespedesRoutes);
app.use('/reservas', reservasRoutes);
app.use('/experiencias', experienciasRoutes);
app.use('/retroalimentacion', retroalimentacionRoutes);
app.use('/checkin', checkinRoutes);

// Ruta raíz
app.get('/', (req, res) => {
  res.json({
    mensaje: 'Hotel Casa Josefa - API Backend',
    version: '1.0.0',
    documentacion: '/docs',
    salud: '/health'
  });
});

// Middleware para rutas no encontradas
app.use(rutaNoEncontrada);

// Middleware de manejo de errores (debe ir al final)
app.use(manejarErrores);

module.exports = app;
