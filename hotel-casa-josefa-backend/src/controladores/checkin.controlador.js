const CheckinModelo = require('../modelos/checkin.modelo');
const Logger = require('../utilidades/logger');
const { crearError } = require('../middlewares/errores');

class CheckinControlador {
  /**
   * Realizar check-in de una reserva
   */
  static async realizarCheckin(req, res, next) {
    try {
      const { id } = req.params;
      const { notas_checkin, numero_personas_real } = req.body;
      
      const reserva = await CheckinModelo.realizarCheckin(
        parseInt(id),
        req.usuario.id,
        { notas_checkin, numero_personas_real }
      );
      
      Logger.info(`Check-in realizado por ${req.usuario.username}`, {
        reserva: reserva.codigo_reserva,
        habitacion: reserva.habitacion_numero,
        huesped: `${reserva.huesped_nombre} ${reserva.huesped_apellido}`,
        usuarioId: req.usuario.id
      });
      
      res.json({
        mensaje: 'Check-in realizado exitosamente',
        reserva
      });
      
    } catch (error) {
      Logger.error('Error realizando check-in', error);
      next(error);
    }
  }
  
  /**
   * Realizar check-out de una reserva
   */
  static async realizarCheckout(req, res, next) {
    try {
      const { id } = req.params;
      const { notas_checkout, gastos_adicionales } = req.body;
      
      const reserva = await CheckinModelo.realizarCheckout(
        parseInt(id),
        req.usuario.id,
        { notas_checkout, gastos_adicionales }
      );
      
      Logger.info(`Check-out realizado por ${req.usuario.username}`, {
        reserva: reserva.codigo_reserva,
        habitacion: reserva.habitacion_numero,
        huesped: `${reserva.huesped_nombre} ${reserva.huesped_apellido}`,
        usuarioId: req.usuario.id,
        gastos_adicionales
      });
      
      res.json({
        mensaje: 'Check-out realizado exitosamente',
        reserva
      });
      
    } catch (error) {
      Logger.error('Error realizando check-out', error);
      next(error);
    }
  }
  
  /**
   * Obtener reservas pendientes de check-in
   */
  static async obtenerPendientesCheckin(req, res, next) {
    try {
      const { fecha } = req.query;
      
      const reservas = await CheckinModelo.obtenerPendientesCheckin(fecha);
      
      const fechaConsulta = fecha || new Date().toISOString().split('T')[0];
      
      res.json({
        fecha: fechaConsulta,
        reservas_pendientes_checkin: reservas,
        total: reservas.length
      });
      
    } catch (error) {
      Logger.error('Error obteniendo reservas pendientes de check-in', error);
      next(error);
    }
  }
  
  /**
   * Obtener reservas pendientes de check-out
   */
  static async obtenerPendientesCheckout(req, res, next) {
    try {
      const { fecha } = req.query;
      
      const reservas = await CheckinModelo.obtenerPendientesCheckout(fecha);
      
      const fechaConsulta = fecha || new Date().toISOString().split('T')[0];
      
      res.json({
        fecha: fechaConsulta,
        reservas_pendientes_checkout: reservas,
        total: reservas.length
      });
      
    } catch (error) {
      Logger.error('Error obteniendo reservas pendientes de check-out', error);
      next(error);
    }
  }
  
  /**
   * Obtener huéspedes actualmente en el hotel
   */
  static async obtenerHuespedesActivos(req, res, next) {
    try {
      const huespedes = await CheckinModelo.obtenerHuespedesActivos();
      
      res.json({
        huespedes_activos: huespedes,
        total: huespedes.length
      });
      
    } catch (error) {
      Logger.error('Error obteniendo huéspedes activos', error);
      next(error);
    }
  }
  
  /**
   * Obtener estadísticas de check-in/check-out
   */
  static async obtenerEstadisticas(req, res, next) {
    try {
      const { fecha } = req.query;
      
      const estadisticas = await CheckinModelo.obtenerEstadisticas(fecha);
      
      const fechaConsulta = fecha || new Date().toISOString().split('T')[0];
      
      res.json({
        fecha: fechaConsulta,
        estadisticas
      });
      
    } catch (error) {
      Logger.error('Error obteniendo estadísticas de check-in/check-out', error);
      next(error);
    }
  }
  
  /**
   * Obtener resumen del día (dashboard)
   */
  static async obtenerResumenDia(req, res, next) {
    try {
      const { fecha } = req.query;
      const fechaConsulta = fecha || new Date().toISOString().split('T')[0];
      
      // Obtener todas las listas en paralelo
      const [
        pendientesCheckin,
        pendientesCheckout,
        huespedesActivos,
        estadisticas
      ] = await Promise.all([
        CheckinModelo.obtenerPendientesCheckin(fechaConsulta),
        CheckinModelo.obtenerPendientesCheckout(fechaConsulta),
        CheckinModelo.obtenerHuespedesActivos(),
        CheckinModelo.obtenerEstadisticas(fechaConsulta)
      ]);
      
      res.json({
        fecha: fechaConsulta,
        resumen: {
          pendientes_checkin: {
            lista: pendientesCheckin,
            total: pendientesCheckin.length
          },
          pendientes_checkout: {
            lista: pendientesCheckout,
            total: pendientesCheckout.length
          },
          huespedes_activos: {
            lista: huespedesActivos,
            total: huespedesActivos.length
          },
          estadisticas
        }
      });
      
    } catch (error) {
      Logger.error('Error obteniendo resumen del día', error);
      next(error);
    }
  }
}

module.exports = CheckinControlador;
