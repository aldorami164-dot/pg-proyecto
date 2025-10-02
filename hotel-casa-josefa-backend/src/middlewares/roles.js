const Logger = require('../utilidades/logger');

/**
 * Middleware para verificar roles específicos
 * @param {Array} rolesPermitidos - Array de roles permitidos
 */
const verificarRoles = (rolesPermitidos) => {
  return (req, res, next) => {
    try {
      if (!req.usuario) {
        return res.status(401).json({
          error: 'Usuario no autenticado',
          codigo: 'NO_AUTENTICADO'
        });
      }
      
      const rolUsuario = req.usuario.rol;
      
      if (!rolesPermitidos.includes(rolUsuario)) {
        Logger.warn(`Acceso denegado para usuario ${req.usuario.username} con rol ${rolUsuario}`, {
          rolesPermitidos,
          rolUsuario,
          ruta: req.path
        });
        
        return res.status(403).json({
          error: 'No tienes permisos para acceder a este recurso',
          codigo: 'ACCESO_DENEGADO',
          rolRequerido: rolesPermitidos,
          rolActual: rolUsuario
        });
      }
      
      next();
    } catch (error) {
      Logger.error('Error en middleware de roles', error);
      return res.status(500).json({
        error: 'Error interno del servidor',
        codigo: 'ERROR_INTERNO'
      });
    }
  };
};

/**
 * Middleware para verificar rol de administrador
 */
const soloAdministrador = verificarRoles(['administrador']);

/**
 * Middleware para verificar rol de recepción o administrador
 */
const recepcionOAdministrador = verificarRoles(['recepcion', 'administrador']);

/**
 * Middleware para verificar que el usuario puede modificar solo sus propios datos
 * (excepto administradores que pueden modificar cualquier usuario)
 */
const propietarioOAdministrador = (req, res, next) => {
  try {
    if (!req.usuario) {
      return res.status(401).json({
        error: 'Usuario no autenticado',
        codigo: 'NO_AUTENTICADO'
      });
    }
    
    const esAdministrador = req.usuario.rol === 'administrador';
    const idUsuarioRuta = parseInt(req.params.id);
    const idUsuarioActual = req.usuario.id;
    
    if (!esAdministrador && idUsuarioRuta !== idUsuarioActual) {
      return res.status(403).json({
        error: 'Solo puedes modificar tu propia información',
        codigo: 'ACCESO_DENEGADO'
      });
    }
    
    next();
  } catch (error) {
    Logger.error('Error en middleware propietarioOAdministrador', error);
    return res.status(500).json({
      error: 'Error interno del servidor',
      codigo: 'ERROR_INTERNO'
    });
  }
};

module.exports = {
  verificarRoles,
  soloAdministrador,
  recepcionOAdministrador,
  propietarioOAdministrador
};
