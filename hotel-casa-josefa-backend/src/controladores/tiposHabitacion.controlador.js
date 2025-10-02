const TiposHabitacionModelo = require('../modelos/tiposHabitacion.modelo');
const Logger = require('../utilidades/logger');
const { crearError } = require('../middlewares/errores');

class TiposHabitacionControlador {
  /**
   * Obtener todos los tipos de habitación
   */
  static async obtenerTodos(req, res, next) {
    try {
      const { solo_activos } = req.query;
      const soloActivos = solo_activos === 'true';
      
      const tipos = await TiposHabitacionModelo.obtenerTodos(soloActivos);
      
      res.json({
        tipos_habitacion: tipos
      });
      
    } catch (error) {
      Logger.error('Error obteniendo tipos de habitación', error);
      next(error);
    }
  }
  
  /**
   * Obtener tipo de habitación por ID
   */
  static async obtenerPorId(req, res, next) {
    try {
      const { id } = req.params;
      
      const tipo = await TiposHabitacionModelo.obtenerPorId(parseInt(id));
      
      if (!tipo) {
        return next(crearError('Tipo de habitación no encontrado', 404, 'TIPO_NO_ENCONTRADO'));
      }
      
      res.json({ tipo_habitacion: tipo });
      
    } catch (error) {
      Logger.error('Error obteniendo tipo de habitación por ID', error);
      next(error);
    }
  }
  
  /**
   * Crear nuevo tipo de habitación
   */
  static async crear(req, res, next) {
    try {
      const { nombre, descripcion, capacidad_maxima, precio_base, amenidades } = req.body;
      
      const tipo = await TiposHabitacionModelo.crear({
        nombre,
        descripcion,
        capacidad_maxima: parseInt(capacidad_maxima),
        precio_base: parseFloat(precio_base),
        amenidades
      });
      
      Logger.info(`Tipo de habitación creado por ${req.usuario.username}`, { 
        tipoCreado: tipo.nombre,
        creadorId: req.usuario.id 
      });
      
      res.status(201).json({
        mensaje: 'Tipo de habitación creado exitosamente',
        tipo_habitacion: tipo
      });
      
    } catch (error) {
      Logger.error('Error creando tipo de habitación', error);
      next(error);
    }
  }
  
  /**
   * Actualizar tipo de habitación
   */
  static async actualizar(req, res, next) {
    try {
      const { id } = req.params;
      const { nombre, descripcion, capacidad_maxima, precio_base, amenidades } = req.body;
      
      const datosActualizacion = {};
      
      if (nombre) datosActualizacion.nombre = nombre;
      if (descripcion !== undefined) datosActualizacion.descripcion = descripcion;
      if (capacidad_maxima) datosActualizacion.capacidad_maxima = parseInt(capacidad_maxima);
      if (precio_base) datosActualizacion.precio_base = parseFloat(precio_base);
      if (amenidades !== undefined) datosActualizacion.amenidades = amenidades;
      
      const tipo = await TiposHabitacionModelo.actualizar(parseInt(id), datosActualizacion);
      
      Logger.info(`Tipo de habitación actualizado por ${req.usuario.username}`, { 
        tipoActualizado: tipo.nombre,
        actualizadorId: req.usuario.id,
        cambios: datosActualizacion
      });
      
      res.json({
        mensaje: 'Tipo de habitación actualizado exitosamente',
        tipo_habitacion: tipo
      });
      
    } catch (error) {
      Logger.error('Error actualizando tipo de habitación', error);
      next(error);
    }
  }
  
  /**
   * Desactivar tipo de habitación
   */
  static async desactivar(req, res, next) {
    try {
      const { id } = req.params;
      
      const tipo = await TiposHabitacionModelo.desactivar(parseInt(id));
      
      Logger.info(`Tipo de habitación desactivado por ${req.usuario.username}`, { 
        tipoDesactivado: tipo.nombre,
        desactivadorId: req.usuario.id 
      });
      
      res.json({
        mensaje: 'Tipo de habitación desactivado exitosamente',
        tipo_habitacion: tipo
      });
      
    } catch (error) {
      Logger.error('Error desactivando tipo de habitación', error);
      next(error);
    }
  }
  
  /**
   * Activar tipo de habitación
   */
  static async activar(req, res, next) {
    try {
      const { id } = req.params;
      
      const tipo = await TiposHabitacionModelo.activar(parseInt(id));
      
      Logger.info(`Tipo de habitación activado por ${req.usuario.username}`, { 
        tipoActivado: tipo.nombre,
        activadorId: req.usuario.id 
      });
      
      res.json({
        mensaje: 'Tipo de habitación activado exitosamente',
        tipo_habitacion: tipo
      });
      
    } catch (error) {
      Logger.error('Error activando tipo de habitación', error);
      next(error);
    }
  }
  
  /**
   * Obtener estadísticas de tipos de habitación
   */
  static async obtenerEstadisticas(req, res, next) {
    try {
      const estadisticas = await TiposHabitacionModelo.obtenerEstadisticas();
      
      res.json({
        estadisticas
      });
      
    } catch (error) {
      Logger.error('Error obteniendo estadísticas de tipos de habitación', error);
      next(error);
    }
  }
}

module.exports = TiposHabitacionControlador;
