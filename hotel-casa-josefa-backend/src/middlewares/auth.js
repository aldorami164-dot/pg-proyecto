const { verificarToken } = require('../utilidades/jwt');
const { ejecutarConsulta } = require('../configuracion/db');
const Logger = require('../utilidades/logger');

/**
 * Middleware para verificar autenticación JWT
 */
const verificarAuth = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    
    if (!authHeader) {
      return res.status(401).json({
        error: 'Token de acceso requerido',
        codigo: 'TOKEN_REQUERIDO'
      });
    }
    
    const token = authHeader.split(' ')[1]; // Bearer TOKEN
    
    if (!token) {
      return res.status(401).json({
        error: 'Formato de token inválido',
        codigo: 'TOKEN_FORMATO_INVALIDO'
      });
    }
    
    // Verificar token
    const payload = verificarToken(token);
    
    // Verificar que el usuario existe y está activo
    const resultado = await ejecutarConsulta(
      `SELECT u.id, u.username, u.email, u.nombre, u.apellido, u.activo, 
              r.nombre as rol, r.id as rol_id
       FROM usuarios u 
       JOIN roles r ON u.rol_id = r.id 
       WHERE u.id = $1 AND u.activo = true`,
      [payload.id]
    );
    
    if (resultado.rows.length === 0) {
      return res.status(401).json({
        error: 'Usuario no encontrado o inactivo',
        codigo: 'USUARIO_INACTIVO'
      });
    }
    
    // Agregar información del usuario al request
    req.usuario = resultado.rows[0];
    
    // Actualizar último acceso
    await ejecutarConsulta(
      'UPDATE usuarios SET ultimo_acceso = CURRENT_TIMESTAMP WHERE id = $1',
      [payload.id]
    );
    
    next();
  } catch (error) {
    Logger.error('Error en middleware de autenticación', error);
    
    if (error.message === 'Token inválido') {
      return res.status(401).json({
        error: 'Token inválido o expirado',
        codigo: 'TOKEN_INVALIDO'
      });
    }
    
    return res.status(500).json({
      error: 'Error interno del servidor',
      codigo: 'ERROR_INTERNO'
    });
  }
};

/**
 * Middleware opcional de autenticación (no falla si no hay token)
 */
const verificarAuthOpcional = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    
    if (!authHeader) {
      req.usuario = null;
      return next();
    }
    
    const token = authHeader.split(' ')[1];
    
    if (!token) {
      req.usuario = null;
      return next();
    }
    
    const payload = verificarToken(token);
    
    const resultado = await ejecutarConsulta(
      `SELECT u.id, u.username, u.email, u.nombre, u.apellido, u.activo, 
              r.nombre as rol, r.id as rol_id
       FROM usuarios u 
       JOIN roles r ON u.rol_id = r.id 
       WHERE u.id = $1 AND u.activo = true`,
      [payload.id]
    );
    
    req.usuario = resultado.rows.length > 0 ? resultado.rows[0] : null;
    
    next();
  } catch (error) {
    req.usuario = null;
    next();
  }
};

module.exports = {
  verificarAuth,
  verificarAuthOpcional
};
