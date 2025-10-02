const rateLimit = require('express-rate-limit');
const Logger = require('../utilidades/logger');

/**
 * Rate limiter general para la API
 */
const limitadorGeneral = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutos
  max: 100, // máximo 100 requests por ventana por IP
  message: {
    error: 'Demasiadas solicitudes desde esta IP',
    codigo: 'RATE_LIMIT_EXCEDIDO',
    reintentar: '15 minutos'
  },
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res) => {
    Logger.warn('Rate limit excedido', {
      ip: req.ip,
      userAgent: req.get('User-Agent'),
      url: req.url
    });
    
    res.status(429).json({
      error: 'Demasiadas solicitudes desde esta IP',
      codigo: 'RATE_LIMIT_EXCEDIDO',
      reintentar: '15 minutos'
    });
  }
});

/**
 * Rate limiter estricto para login
 */
const limitadorLogin = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutos
  max: 5, // máximo 5 intentos de login por IP
  message: {
    error: 'Demasiados intentos de login',
    codigo: 'LOGIN_RATE_LIMIT',
    reintentar: '15 minutos'
  },
  standardHeaders: true,
  legacyHeaders: false,
  skipSuccessfulRequests: true, // No contar requests exitosos
  handler: (req, res) => {
    Logger.warn('Rate limit de login excedido', {
      ip: req.ip,
      userAgent: req.get('User-Agent'),
      username: req.body?.username
    });
    
    res.status(429).json({
      error: 'Demasiados intentos de login desde esta IP',
      codigo: 'LOGIN_RATE_LIMIT',
      reintentar: '15 minutos'
    });
  }
});

/**
 * Rate limiter para creación de recursos
 */
const limitadorCreacion = rateLimit({
  windowMs: 60 * 1000, // 1 minuto
  max: 10, // máximo 10 creaciones por minuto
  message: {
    error: 'Demasiadas creaciones de recursos',
    codigo: 'CREACION_RATE_LIMIT',
    reintentar: '1 minuto'
  },
  standardHeaders: true,
  legacyHeaders: false
});

/**
 * Rate limiter para solicitudes de servicios (QR)
 */
const limitadorServicios = rateLimit({
  windowMs: 5 * 60 * 1000, // 5 minutos
  max: 3, // máximo 3 solicitudes de servicio por 5 minutos
  message: {
    error: 'Demasiadas solicitudes de servicio',
    codigo: 'SERVICIO_RATE_LIMIT',
    reintentar: '5 minutos'
  },
  standardHeaders: true,
  legacyHeaders: false
});

module.exports = {
  limitadorGeneral,
  limitadorLogin,
  limitadorCreacion,
  limitadorServicios
};
