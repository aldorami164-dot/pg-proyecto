const ReservasModelo = require('../modelos/reservas.modelo');
const Logger = require('../utilidades/logger');
const { crearError } = require('../middlewares/errores');

class ReservasControlador {
  /**
   * Obtener todas las reservas con filtros y paginación
   */
  static async obtenerTodas(req, res, next) {
    try {
      const { pagina, limite, offset } = req.paginacion;
      const { 
        estado_id, habitacion_id, huesped_id, fecha_desde, 
        fecha_hasta, canal_reserva, busqueda 
      } = req.query;
      
      const filtros = {};
      if (estado_id) filtros.estado_id = parseInt(estado_id);
      if (habitacion_id) filtros.habitacion_id = parseInt(habitacion_id);
      if (huesped_id) filtros.huesped_id = parseInt(huesped_id);
      if (fecha_desde) filtros.fecha_desde = fecha_desde;
      if (fecha_hasta) filtros.fecha_hasta = fecha_hasta;
      if (canal_reserva) filtros.canal_reserva = canal_reserva;
      if (busqueda) filtros.busqueda = busqueda;
      
      const resultado = await ReservasModelo.obtenerTodas(offset, limite, filtros);
      
      const totalPaginas = Math.ceil(resultado.total / limite);
      
      res.set('X-Total-Count', resultado.total);
      res.set('X-Page-Count', totalPaginas);
      
      res.json({
        reservas: resultado.reservas,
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
      Logger.error('Error obteniendo reservas', error);
      next(error);
    }
  }
  
  /**
   * Obtener reserva por ID
   */
  static async obtenerPorId(req, res, next) {
    try {
      const { id } = req.params;
      
      const reserva = await ReservasModelo.obtenerPorId(parseInt(id));
      
      if (!reserva) {
        return next(crearError('Reserva no encontrada', 404, 'RESERVA_NO_ENCONTRADA'));
      }
      
      res.json({ reserva });
      
    } catch (error) {
      Logger.error('Error obteniendo reserva por ID', error);
      next(error);
    }
  }
  
  /**
   * Obtener reserva por código
   */
  static async obtenerPorCodigo(req, res, next) {
    try {
      const { codigo } = req.params;
      
      const reserva = await ReservasModelo.obtenerPorCodigo(codigo);
      
      if (!reserva) {
        return next(crearError('Reserva no encontrada', 404, 'RESERVA_NO_ENCONTRADA'));
      }
      
      res.json({ reserva });
      
    } catch (error) {
      Logger.error('Error obteniendo reserva por código', error);
      next(error);
    }
  }
  
  /**
   * Crear nueva reserva
   */
  static async crear(req, res, next) {
    try {
      const { 
        huesped_id, habitacion_id, fecha_checkin, fecha_checkout, 
        numero_adultos, numero_ninos, anticipo, canal_reserva, 
        notas_especiales 
      } = req.body;
      
      const reserva = await ReservasModelo.crear({
        huesped_id: parseInt(huesped_id),
        habitacion_id: parseInt(habitacion_id),
        fecha_checkin,
        fecha_checkout,
        numero_adultos: parseInt(numero_adultos),
        numero_ninos: numero_ninos ? parseInt(numero_ninos) : 0,
        anticipo: anticipo ? parseFloat(anticipo) : 0,
        canal_reserva,
        notas_especiales
      }, req.usuario.id);
      
      Logger.info(`Reserva creada por ${req.usuario.username}`, { 
        reserva: reserva.codigo_reserva,
        huesped: `${reserva.huesped_nombre} ${reserva.huesped_apellido}`,
        habitacion: reserva.habitacion_numero,
        creadorId: req.usuario.id 
      });
      
      res.status(201).json({
        mensaje: 'Reserva creada exitosamente',
        reserva
      });
      
    } catch (error) {
      Logger.error('Error creando reserva', error);
      next(error);
    }
  }
  
  /**
   * Actualizar reserva
   */
  static async actualizar(req, res, next) {
    try {
      const { id } = req.params;
      const { 
        huesped_id, habitacion_id, fecha_checkin, fecha_checkout, 
        numero_adultos, numero_ninos, anticipo, canal_reserva, 
        notas_especiales, estado_id 
      } = req.body;
      
      const datosActualizacion = {};
      
      if (huesped_id) datosActualizacion.huesped_id = parseInt(huesped_id);
      if (habitacion_id) datosActualizacion.habitacion_id = parseInt(habitacion_id);
      if (fecha_checkin) datosActualizacion.fecha_checkin = fecha_checkin;
      if (fecha_checkout) datosActualizacion.fecha_checkout = fecha_checkout;
      if (numero_adultos) datosActualizacion.numero_adultos = parseInt(numero_adultos);
      if (numero_ninos !== undefined) datosActualizacion.numero_ninos = parseInt(numero_ninos);
      if (anticipo !== undefined) datosActualizacion.anticipo = parseFloat(anticipo);
      if (canal_reserva) datosActualizacion.canal_reserva = canal_reserva;
      if (notas_especiales !== undefined) datosActualizacion.notas_especiales = notas_especiales;
      if (estado_id) datosActualizacion.estado_id = parseInt(estado_id);
      
      const reserva = await ReservasModelo.actualizar(parseInt(id), datosActualizacion, req.usuario.id);
      
      Logger.info(`Reserva actualizada por ${req.usuario.username}`, { 
        reserva: reserva.codigo_reserva,
        actualizadorId: req.usuario.id,
        cambios: datosActualizacion
      });
      
      res.json({
        mensaje: 'Reserva actualizada exitosamente',
        reserva
      });
      
    } catch (error) {
      Logger.error('Error actualizando reserva', error);
      next(error);
    }
  }
  
  /**
   * Cancelar reserva
   */
  static async cancelar(req, res, next) {
    try {
      const { id } = req.params;
      
      const reserva = await ReservasModelo.cancelar(parseInt(id), req.usuario.id);
      
      Logger.info(`Reserva cancelada por ${req.usuario.username}`, { 
        reserva: reserva.codigo_reserva,
        canceladorId: req.usuario.id 
      });
      
      res.json({
        mensaje: 'Reserva cancelada exitosamente',
        reserva
      });
      
    } catch (error) {
      Logger.error('Error cancelando reserva', error);
      next(error);
    }
  }
  
  /**
   * Obtener estados de reserva
   */
  static async obtenerEstados(req, res, next) {
    try {
      const estados = await ReservasModelo.obtenerEstados();
      
      res.json({
        estados
      });
      
    } catch (error) {
      Logger.error('Error obteniendo estados de reserva', error);
      next(error);
    }
  }
  
  /**
   * Obtener reservas por fecha (para dashboard)
   */
  static async obtenerPorFecha(req, res, next) {
    try {
      const { fecha } = req.query;
      const fechaConsulta = fecha || new Date().toISOString().split('T')[0];
      
      const reservas = await ReservasModelo.obtenerPorFecha(fechaConsulta);
      
      res.json({
        fecha: fechaConsulta,
        reservas,
        total: reservas.length
      });
      
    } catch (error) {
      Logger.error('Error obteniendo reservas por fecha', error);
      next(error);
    }
  }
}

module.exports = ReservasControlador;
