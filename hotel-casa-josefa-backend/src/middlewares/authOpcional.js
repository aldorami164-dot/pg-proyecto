const jwt = require('jsonwebtoken');
const { JWT_SECRET } = require('../configuracion/env');
const Logger = require('../utilidades/logger');

/**
 * Middleware de autenticación opcional
 * No bloquea la petición si no hay token o es inválido
 */
const verificarAuthOpcional = (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      // No hay token, continuar sin usuario
      req.usuario = null;
      return next();
    }
    
    const token = authHeader.substring(7);
    
    if (!token) {
      req.usuario = null;
      return next();
    }
    
    try {
      const decoded = jwt.verify(token, JWT_SECRET);
      req.usuario = decoded;
      Logger.debug('Token válido en auth opcional', { userId: decoded.id });
    } catch (error) {
      // Token inválido, continuar sin usuario
      req.usuario = null;
      Logger.debug('Token inválido en auth opcional', { error: error.message });
    }
    
    next();
    
  } catch (error) {
    Logger.error('Error en middleware de auth opcional', error);
    req.usuario = null;
    next();
  }
};

module.exports = {
  verificarAuthOpcional
};
