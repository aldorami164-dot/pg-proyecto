const { validationResult } = require('express-validator');
const Logger = require('../utilidades/logger');

/**
 * Middleware para validar resultados de express-validator
 */
const validarResultados = (req, res, next) => {
  const errores = validationResult(req);
  
  if (!errores.isEmpty()) {
    Logger.warn('Errores de validación', {
      errores: errores.array(),
      url: req.url,
      method: req.method,
      body: req.body
    });
    
    return res.status(400).json({
      error: 'Datos de entrada inválidos',
      codigo: 'VALIDACION_ERROR',
      detalles: errores.array().map(error => ({
        campo: error.path,
        valor: error.value,
        mensaje: error.msg
      }))
    });
  }
  
  next();
};

/**
 * Middleware para sanitizar datos de entrada
 */
const sanitizarDatos = (req, res, next) => {
  // Remover campos undefined y null del body
  if (req.body && typeof req.body === 'object') {
    Object.keys(req.body).forEach(key => {
      if (req.body[key] === undefined || req.body[key] === null) {
        delete req.body[key];
      }
      
      // Trimear strings
      if (typeof req.body[key] === 'string') {
        req.body[key] = req.body[key].trim();
      }
    });
  }
  
  next();
};

/**
 * Middleware para validar paginación
 */
const validarPaginacion = (req, res, next) => {
  const { pagina = 1, limite = 10 } = req.query;
  
  const paginaNum = parseInt(pagina);
  const limiteNum = parseInt(limite);
  
  if (isNaN(paginaNum) || paginaNum < 1) {
    return res.status(400).json({
      error: 'Número de página inválido',
      codigo: 'PAGINA_INVALIDA'
    });
  }
  
  if (isNaN(limiteNum) || limiteNum < 1 || limiteNum > 100) {
    return res.status(400).json({
      error: 'Límite inválido (debe ser entre 1 y 100)',
      codigo: 'LIMITE_INVALIDO'
    });
  }
  
  req.paginacion = {
    pagina: paginaNum,
    limite: limiteNum,
    offset: (paginaNum - 1) * limiteNum
  };
  
  next();
};

module.exports = {
  validarResultados,
  sanitizarDatos,
  validarPaginacion
};
