const Logger = require('../utilidades/logger');

/**
 * Middleware para manejo centralizado de errores
 */
const manejarErrores = (error, req, res, next) => {
  Logger.error('Error capturado por middleware', {
    error: error.message,
    stack: error.stack,
    url: req.url,
    method: req.method,
    ip: req.ip,
    userAgent: req.get('User-Agent')
  });
  
  // Error de validación de Joi
  if (error.isJoi) {
    return res.status(400).json({
      error: 'Datos de entrada inválidos',
      codigo: 'VALIDACION_ERROR',
      detalles: error.details.map(detail => ({
        campo: detail.path.join('.'),
        mensaje: detail.message
      }))
    });
  }
  
  // Error de base de datos PostgreSQL
  if (error.code) {
    switch (error.code) {
      case '23505': // Violación de restricción única
        return res.status(409).json({
          error: 'El registro ya existe',
          codigo: 'DUPLICADO',
          detalle: error.detail
        });
      
      case '23503': // Violación de clave foránea
        return res.status(400).json({
          error: 'Referencia inválida',
          codigo: 'REFERENCIA_INVALIDA',
          detalle: error.detail
        });
      
      case '23502': // Violación de NOT NULL
        return res.status(400).json({
          error: 'Campo requerido faltante',
          codigo: 'CAMPO_REQUERIDO',
          detalle: error.detail
        });
      
      case '22P02': // Tipo de dato inválido
        return res.status(400).json({
          error: 'Tipo de dato inválido',
          codigo: 'TIPO_INVALIDO'
        });
      
      default:
        Logger.error('Error de base de datos no manejado', { code: error.code, detail: error.detail });
    }
  }
  
  // Error de JWT
  if (error.name === 'JsonWebTokenError') {
    return res.status(401).json({
      error: 'Token inválido',
      codigo: 'TOKEN_INVALIDO'
    });
  }
  
  if (error.name === 'TokenExpiredError') {
    return res.status(401).json({
      error: 'Token expirado',
      codigo: 'TOKEN_EXPIRADO'
    });
  }
  
  // Error personalizado con status
  if (error.status) {
    return res.status(error.status).json({
      error: error.message,
      codigo: error.codigo || 'ERROR_PERSONALIZADO'
    });
  }
  
  // Error genérico del servidor
  res.status(500).json({
    error: process.env.NODE_ENV === 'development' 
      ? error.message 
      : 'Error interno del servidor',
    codigo: 'ERROR_INTERNO'
  });
};

/**
 * Middleware para rutas no encontradas
 */
const rutaNoEncontrada = (req, res) => {
  res.status(404).json({
    error: `Ruta ${req.method} ${req.path} no encontrada`,
    codigo: 'RUTA_NO_ENCONTRADA'
  });
};

/**
 * Crear error personalizado
 */
const crearError = (mensaje, status = 500, codigo = 'ERROR_PERSONALIZADO') => {
  const error = new Error(mensaje);
  error.status = status;
  error.codigo = codigo;
  return error;
};

module.exports = {
  manejarErrores,
  rutaNoEncontrada,
  crearError
};
