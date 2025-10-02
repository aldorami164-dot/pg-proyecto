const RolesModelo = require('../modelos/roles.modelo');
const Logger = require('../utilidades/logger');
const { crearError } = require('../middlewares/errores');

class RolesControlador {
  /**
   * Obtener todos los roles
   */
  static async obtenerTodos(req, res, next) {
    try {
      const roles = await RolesModelo.obtenerTodos();
      
      res.json({
        roles
      });
      
    } catch (error) {
      Logger.error('Error obteniendo roles', error);
      next(error);
    }
  }
  
  /**
   * Obtener rol por ID
   */
  static async obtenerPorId(req, res, next) {
    try {
      const { id } = req.params;
      
      const rol = await RolesModelo.obtenerPorId(parseInt(id));
      
      if (!rol) {
        return next(crearError('Rol no encontrado', 404, 'ROL_NO_ENCONTRADO'));
      }
      
      res.json({ rol });
      
    } catch (error) {
      Logger.error('Error obteniendo rol por ID', error);
      next(error);
    }
  }
  
  /**
   * Obtener estadísticas de roles
   */
  static async obtenerEstadisticas(req, res, next) {
    try {
      const estadisticas = await RolesModelo.obtenerEstadisticas();
      
      res.json({
        estadisticas
      });
      
    } catch (error) {
      Logger.error('Error obteniendo estadísticas de roles', error);
      next(error);
    }
  }
}

module.exports = RolesControlador;
