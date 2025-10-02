const HabitacionesModelo = require('../modelos/habitaciones.modelo');
const Logger = require('../utilidades/logger');
const { crearError } = require('../middlewares/errores');

class HabitacionesControlador {
  /**
   * Obtener todas las habitaciones con filtros y paginación
   */
  static async obtenerTodas(req, res, next) {
    try {
      const { pagina, limite, offset } = req.paginacion;
      const { estado, tipo_habitacion_id, piso, activa, busqueda } = req.query;
      
      const filtros = {};
      if (estado) filtros.estado = estado;
      if (tipo_habitacion_id) filtros.tipo_habitacion_id = parseInt(tipo_habitacion_id);
      if (piso) filtros.piso = parseInt(piso);
      if (activa !== undefined) filtros.activa = activa === 'true';
      if (busqueda) filtros.busqueda = busqueda;
      
      const resultado = await HabitacionesModelo.obtenerTodas(offset, limite, filtros);
      
      const totalPaginas = Math.ceil(resultado.total / limite);
      
      res.set('X-Total-Count', resultado.total);
      res.set('X-Page-Count', totalPaginas);
      
      res.json({
        habitaciones: resultado.habitaciones,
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
      Logger.error('Error obteniendo habitaciones', error);
      next(error);
    }
  }
  
  /**
   * Obtener habitación por ID
   */
  static async obtenerPorId(req, res, next) {
    try {
      const { id } = req.params;
      
      const habitacion = await HabitacionesModelo.obtenerPorId(parseInt(id));
      
      if (!habitacion) {
        return next(crearError('Habitación no encontrada', 404, 'HABITACION_NO_ENCONTRADA'));
      }
      
      res.json({ habitacion });
      
    } catch (error) {
      Logger.error('Error obteniendo habitación por ID', error);
      next(error);
    }
  }
  
  /**
   * Crear nueva habitación
   */
  static async crear(req, res, next) {
    try {
      const { numero, tipo_habitacion_id, piso, estado, descripcion } = req.body;
      
      const habitacion = await HabitacionesModelo.crear({
        numero,
        tipo_habitacion_id: parseInt(tipo_habitacion_id),
        piso: piso ? parseInt(piso) : null,
        estado,
        descripcion
      });
      
      Logger.info(`Habitación creada por ${req.usuario.username}`, { 
        habitacionCreada: habitacion.numero,
        creadorId: req.usuario.id 
      });
      
      res.status(201).json({
        mensaje: 'Habitación creada exitosamente',
        habitacion
      });
      
    } catch (error) {
      Logger.error('Error creando habitación', error);
      next(error);
    }
  }
  
  /**
   * Actualizar habitación
   */
  static async actualizar(req, res, next) {
    try {
      const { id } = req.params;
      const { numero, tipo_habitacion_id, piso, descripcion } = req.body;
      
      const datosActualizacion = {};
      
      if (numero) datosActualizacion.numero = numero;
      if (tipo_habitacion_id) datosActualizacion.tipo_habitacion_id = parseInt(tipo_habitacion_id);
      if (piso) datosActualizacion.piso = parseInt(piso);
      if (descripcion !== undefined) datosActualizacion.descripcion = descripcion;
      
      const habitacion = await HabitacionesModelo.actualizar(parseInt(id), datosActualizacion);
      
      Logger.info(`Habitación actualizada por ${req.usuario.username}`, { 
        habitacionActualizada: habitacion.numero,
        actualizadorId: req.usuario.id,
        cambios: datosActualizacion
      });
      
      res.json({
        mensaje: 'Habitación actualizada exitosamente',
        habitacion
      });
      
    } catch (error) {
      Logger.error('Error actualizando habitación', error);
      next(error);
    }
  }
  
  /**
   * Cambiar estado de habitación
   */
  static async cambiarEstado(req, res, next) {
    try {
      const { id } = req.params;
      const { estado } = req.body;
      
      const habitacion = await HabitacionesModelo.cambiarEstado(parseInt(id), estado);
      
      Logger.info(`Estado de habitación cambiado por ${req.usuario.username}`, { 
        habitacion: habitacion.numero,
        nuevoEstado: estado,
        usuarioId: req.usuario.id 
      });
      
      res.json({
        mensaje: 'Estado de habitación cambiado exitosamente',
        habitacion
      });
      
    } catch (error) {
      Logger.error('Error cambiando estado de habitación', error);
      next(error);
    }
  }
  
  /**
   * Generar código QR para habitación
   */
  static async generarQR(req, res, next) {
    try {
      const { id } = req.params;
      
      const qrData = await HabitacionesModelo.generarQR(parseInt(id));
      
      Logger.info(`QR generado para habitación por ${req.usuario.username}`, { 
        habitacion: qrData.numero,
        usuarioId: req.usuario.id 
      });
      
      res.json({
        mensaje: 'Código QR generado exitosamente',
        qr_data: qrData
      });
      
    } catch (error) {
      Logger.error('Error generando QR para habitación', error);
      next(error);
    }
  }
  
  /**
   * Desactivar habitación
   */
  static async desactivar(req, res, next) {
    try {
      const { id } = req.params;
      
      const habitacion = await HabitacionesModelo.desactivar(parseInt(id));
      
      Logger.info(`Habitación desactivada por ${req.usuario.username}`, { 
        habitacionDesactivada: habitacion.numero,
        desactivadorId: req.usuario.id 
      });
      
      res.json({
        mensaje: 'Habitación desactivada exitosamente',
        habitacion
      });
      
    } catch (error) {
      Logger.error('Error desactivando habitación', error);
      next(error);
    }
  }
  
  /**
   * Activar habitación
   */
  static async activar(req, res, next) {
    try {
      const { id } = req.params;
      
      const habitacion = await HabitacionesModelo.activar(parseInt(id));
      
      Logger.info(`Habitación activada por ${req.usuario.username}`, { 
        habitacionActivada: habitacion.numero,
        activadorId: req.usuario.id 
      });
      
      res.json({
        mensaje: 'Habitación activada exitosamente',
        habitacion
      });
      
    } catch (error) {
      Logger.error('Error activando habitación', error);
      next(error);
    }
  }
  
  /**
   * Obtener ocupación actual
   */
  static async obtenerOcupacion(req, res, next) {
    try {
      const ocupacion = await HabitacionesModelo.obtenerOcupacion();
      
      // Agrupar por estado para estadísticas
      const estadisticas = ocupacion.reduce((acc, hab) => {
        const estado = hab.reserva_id ? 'ocupada' : hab.estado;
        acc[estado] = (acc[estado] || 0) + 1;
        return acc;
      }, {});
      
      res.json({
        ocupacion,
        estadisticas,
        total_habitaciones: ocupacion.length
      });
      
    } catch (error) {
      Logger.error('Error obteniendo ocupación', error);
      next(error);
    }
  }
}

module.exports = HabitacionesControlador;
