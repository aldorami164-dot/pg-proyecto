const RetroalimentacionModelo = require('../modelos/retroalimentacion.modelo');
const Logger = require('../utilidades/logger');
const { crearError } = require('../middlewares/errores');

class RetroalimentacionControlador {
  /**
   * Obtener toda la retroalimentación con filtros y paginación (solo admin)
   */
  static async obtenerToda(req, res, next) {
    try {
      const { pagina, limite, offset } = req.paginacion;
      const { 
        puntuacion, categoria, respondido, habitacion_id, 
        fecha_desde, fecha_hasta, busqueda 
      } = req.query;
      
      const filtros = {};
      if (puntuacion) filtros.puntuacion = parseInt(puntuacion);
      if (categoria) filtros.categoria = categoria;
      if (respondido !== undefined) filtros.respondido = respondido === 'true';
      if (habitacion_id) filtros.habitacion_id = parseInt(habitacion_id);
      if (fecha_desde) filtros.fecha_desde = fecha_desde;
      if (fecha_hasta) filtros.fecha_hasta = fecha_hasta;
      if (busqueda) filtros.busqueda = busqueda;
      
      const resultado = await RetroalimentacionModelo.obtenerToda(offset, limite, filtros);
      
      const totalPaginas = Math.ceil(resultado.total / limite);
      
      res.set('X-Total-Count', resultado.total);
      res.set('X-Page-Count', totalPaginas);
      
      res.json({
        retroalimentacion: resultado.retroalimentacion,
        paginacion: {
          pagina,
          limite,
          total: resultado.total,
          totalPaginas,
          hayMas: pagina < totalPaginas
        },
        filtros_aplicados: filtros
      });
      
    } catch (error) {
      Logger.error('Error obteniendo retroalimentación', error);
      next(error);
    }
  }
  
  /**
   * Obtener retroalimentación por ID (solo admin)
   */
  static async obtenerPorId(req, res, next) {
    try {
      const { id } = req.params;
      
      const retroalimentacion = await RetroalimentacionModelo.obtenerPorId(parseInt(id));
      
      if (!retroalimentacion) {
        return next(crearError('Retroalimentación no encontrada', 404, 'RETROALIMENTACION_NO_ENCONTRADA'));
      }
      
      res.json({ retroalimentacion });
      
    } catch (error) {
      Logger.error('Error obteniendo retroalimentación por ID', error);
      next(error);
    }
  }
  
  /**
   * Crear nueva retroalimentación (desde frontend QR - público)
   */
  static async crear(req, res, next) {
    try {
      const { 
        reserva_id, habitacion_id, nombre, email, puntuacion, 
        comentarios, categoria 
      } = req.body;
      
      const ipAddress = req.ip || req.connection.remoteAddress;
      
      const retroalimentacion = await RetroalimentacionModelo.crear({
        reserva_id: reserva_id ? parseInt(reserva_id) : null,
        habitacion_id: habitacion_id ? parseInt(habitacion_id) : null,
        nombre,
        email,
        puntuacion: parseInt(puntuacion),
        comentarios,
        categoria
      }, ipAddress);
      
      Logger.info(`Retroalimentación creada: ${nombre}`, { 
        id: retroalimentacion.id,
        puntuacion: retroalimentacion.puntuacion,
        categoria: retroalimentacion.categoria,
        ip: ipAddress
      });
      
      res.status(201).json({
        mensaje: 'Retroalimentación enviada exitosamente',
        retroalimentacion: {
          id: retroalimentacion.id,
          nombre: retroalimentacion.nombre,
          puntuacion: retroalimentacion.puntuacion,
          fecha_envio: retroalimentacion.fecha_envio
        }
      });
      
    } catch (error) {
      Logger.error('Error creando retroalimentación', error);
      next(error);
    }
  }
  
  /**
   * Responder retroalimentación (solo admin)
   */
  static async responder(req, res, next) {
    try {
      const { id } = req.params;
      const { respuesta } = req.body;
      
      const retroalimentacion = await RetroalimentacionModelo.responder(
        parseInt(id), 
        respuesta, 
        req.usuario.id
      );
      
      Logger.info(`Retroalimentación respondida por ${req.usuario.username}`, { 
        id: retroalimentacion.id,
        respondidoPor: req.usuario.id 
      });
      
      res.json({
        mensaje: 'Respuesta enviada exitosamente',
        retroalimentacion
      });
      
    } catch (error) {
      Logger.error('Error respondiendo retroalimentación', error);
      next(error);
    }
  }
  
  /**
   * Eliminar retroalimentación (solo admin)
   */
  static async eliminar(req, res, next) {
    try {
      const { id } = req.params;
      
      const retroalimentacion = await RetroalimentacionModelo.eliminar(parseInt(id));
      
      Logger.info(`Retroalimentación eliminada por ${req.usuario.username}`, { 
        retroalimentacion: retroalimentacion.nombre,
        eliminadorId: req.usuario.id 
      });
      
      res.json({
        mensaje: 'Retroalimentación eliminada exitosamente',
        retroalimentacion
      });
      
    } catch (error) {
      Logger.error('Error eliminando retroalimentación', error);
      next(error);
    }
  }
  
  /**
   * Obtener estadísticas de retroalimentación (solo admin)
   */
  static async obtenerEstadisticas(req, res, next) {
    try {
      const estadisticas = await RetroalimentacionModelo.obtenerEstadisticas();
      
      res.json({
        estadisticas
      });
      
    } catch (error) {
      Logger.error('Error obteniendo estadísticas de retroalimentación', error);
      next(error);
    }
  }
  
  /**
   * Obtener retroalimentación por habitación
   */
  static async obtenerPorHabitacion(req, res, next) {
    try {
      const { habitacion_id } = req.params;
      const { limite = 10 } = req.query;
      
      const retroalimentacion = await RetroalimentacionModelo.obtenerPorHabitacion(
        parseInt(habitacion_id), 
        parseInt(limite)
      );
      
      res.json({
        habitacion_id: parseInt(habitacion_id),
        retroalimentacion
      });
      
    } catch (error) {
      Logger.error('Error obteniendo retroalimentación por habitación', error);
      next(error);
    }
  }
  
  /**
   * Obtener categorías de retroalimentación
   */
  static async obtenerCategorias(req, res, next) {
    try {
      const categorias = await RetroalimentacionModelo.obtenerCategorias();
      
      res.json({
        categorias
      });
      
    } catch (error) {
      Logger.error('Error obteniendo categorías de retroalimentación', error);
      next(error);
    }
  }
  
  /**
   * Obtener retroalimentación reciente (para dashboard)
   */
  static async obtenerReciente(req, res, next) {
    try {
      const { limite = 5 } = req.query;
      
      const retroalimentacion = await RetroalimentacionModelo.obtenerReciente(parseInt(limite));
      
      res.json({
        retroalimentacion_reciente: retroalimentacion
      });
      
    } catch (error) {
      Logger.error('Error obteniendo retroalimentación reciente', error);
      next(error);
    }
  }
}

module.exports = RetroalimentacionControlador;
