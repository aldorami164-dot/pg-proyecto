const cors = require('cors');
const { configuracion } = require('../configuracion/env');

/**
 * Configuración de CORS
 */
const opcionesCors = {
  origin: function (origin, callback) {
    // Permitir requests sin origin (mobile apps, postman, etc.)
    if (!origin) return callback(null, true);
    
    const origenesPermitidos = [
      configuracion.cors.origen,
      'http://localhost:3000',
      'http://localhost:5173',
      'http://localhost:5174', // Frontend QR
      'https://hotel-casa-josefa-admin.vercel.app',
      'https://hotel-casa-josefa-qr.vercel.app'
    ];
    
    if (origenesPermitidos.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error('No permitido por CORS'));
    }
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: [
    'Origin',
    'X-Requested-With',
    'Content-Type',
    'Accept',
    'Authorization',
    'Cache-Control',
    'Pragma'
  ],
  exposedHeaders: ['X-Total-Count', 'X-Page-Count']
};

/**
 * Middleware de CORS configurado
 */
const configurarCors = cors(opcionesCors);

module.exports = {
  configurarCors,
  opcionesCors
};
