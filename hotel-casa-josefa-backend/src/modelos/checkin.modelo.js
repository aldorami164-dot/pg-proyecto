const { ejecutarConsulta, ejecutarTransaccion } = require('../configuracion/db');
const Logger = require('../utilidades/logger');

class CheckinModelo {
  /**
   * Realizar check-in de una reserva
   */
  static async realizarCheckin(reservaId, usuarioId, datosCheckin = {}) {
    const { notas_checkin, numero_personas_real } = datosCheckin;
    
    return await ejecutarTransaccion(async (client) => {
      // Verificar que la reserva existe y está en estado confirmada
      const reserva = await client.query(`
        SELECT r.id, r.codigo_reserva, r.huesped_id, r.habitacion_id, 
               r.fecha_checkin, r.fecha_checkout, r.numero_adultos, r.numero_ninos,
               r.fecha_checkin_real, r.fecha_checkout_real,
               er.nombre as estado_reserva, er.id as estado_id,
               h.numero as habitacion_numero, h.estado as habitacion_estado,
               hu.nombre as huesped_nombre, hu.apellido as huesped_apellido
        FROM reservas r
        JOIN estados_reserva er ON r.estado_id = er.id
        JOIN habitaciones h ON r.habitacion_id = h.id
        JOIN huespedes hu ON r.huesped_id = hu.id
        WHERE r.id = $1
      `, [reservaId]);
      
      if (reserva.rows.length === 0) {
        throw new Error('Reserva no encontrada');
      }
      
      const reservaData = reserva.rows[0];
      
      // Verificar que la reserva está confirmada
      if (reservaData.estado_reserva !== 'confirmada') {
        throw new Error(`No se puede hacer check-in de una reserva en estado: ${reservaData.estado_reserva}`);
      }
      
      // Verificar que no se ha hecho check-in previamente
      if (reservaData.fecha_checkin_real) {
        throw new Error('Ya se ha realizado el check-in para esta reserva');
      }
      
      // Verificar que la habitación está disponible
      if (reservaData.habitacion_estado !== 'disponible') {
        throw new Error(`La habitación ${reservaData.habitacion_numero} no está disponible (estado: ${reservaData.habitacion_estado})`);
      }
      
      // Obtener estado "checkin"
      const estadoCheckin = await client.query(
        "SELECT id FROM estados_reserva WHERE nombre = 'checkin'"
      );
      
      if (estadoCheckin.rows.length === 0) {
        throw new Error('Estado de check-in no encontrado en la base de datos');
      }
      
      // Actualizar reserva con check-in
      const fechaCheckinReal = new Date();
      const totalPersonas = numero_personas_real || (reservaData.numero_adultos + reservaData.numero_ninos);
      
      await client.query(`
        UPDATE reservas 
        SET estado_id = $1, 
            fecha_checkin_real = $2, 
            usuario_checkin_id = $3,
            notas_checkin = $4,
            numero_personas_real = $5,
            actualizado_en = CURRENT_TIMESTAMP
        WHERE id = $6
      `, [
        estadoCheckin.rows[0].id,
        fechaCheckinReal,
        usuarioId,
        notas_checkin,
        totalPersonas,
        reservaId
      ]);
      
      // Cambiar estado de la habitación a ocupada
      await client.query(`
        UPDATE habitaciones 
        SET estado = 'ocupada', actualizado_en = CURRENT_TIMESTAMP
        WHERE id = $1
      `, [reservaData.habitacion_id]);
      
      // Obtener datos actualizados
      const reservaActualizada = await client.query(`
        SELECT r.id, r.codigo_reserva, r.fecha_checkin, r.fecha_checkout,
               r.fecha_checkin_real, r.numero_adultos, r.numero_ninos,
               r.numero_personas_real, r.notas_checkin,
               h.numero as habitacion_numero,
               hu.nombre as huesped_nombre, hu.apellido as huesped_apellido,
               er.nombre as estado_reserva,
               u.nombre as usuario_checkin_nombre
        FROM reservas r
        JOIN habitaciones h ON r.habitacion_id = h.id
        JOIN huespedes hu ON r.huesped_id = hu.id
        JOIN estados_reserva er ON r.estado_id = er.id
        JOIN usuarios u ON r.usuario_checkin_id = u.id
        WHERE r.id = $1
      `, [reservaId]);
      
      Logger.info(`Check-in realizado: ${reservaData.codigo_reserva}`, {
        reservaId,
        habitacion: reservaData.habitacion_numero,
        huesped: `${reservaData.huesped_nombre} ${reservaData.huesped_apellido}`,
        usuarioId,
        fechaCheckin: fechaCheckinReal
      });
      
      return reservaActualizada.rows[0];
    });
  }
  
  /**
   * Realizar check-out de una reserva
   */
  static async realizarCheckout(reservaId, usuarioId, datosCheckout = {}) {
    const { notas_checkout, gastos_adicionales = 0 } = datosCheckout;
    
    return await ejecutarTransaccion(async (client) => {
      // Verificar que la reserva existe y está en estado checkin
      const reserva = await client.query(`
        SELECT r.id, r.codigo_reserva, r.huesped_id, r.habitacion_id, 
               r.fecha_checkin, r.fecha_checkout, r.fecha_checkin_real,
               r.fecha_checkout_real, r.precio_total,
               er.nombre as estado_reserva, er.id as estado_id,
               h.numero as habitacion_numero,
               hu.nombre as huesped_nombre, hu.apellido as huesped_apellido
        FROM reservas r
        JOIN estados_reserva er ON r.estado_id = er.id
        JOIN habitaciones h ON r.habitacion_id = h.id
        JOIN huespedes hu ON r.huesped_id = hu.id
        WHERE r.id = $1
      `, [reservaId]);
      
      if (reserva.rows.length === 0) {
        throw new Error('Reserva no encontrada');
      }
      
      const reservaData = reserva.rows[0];
      
      // Verificar que la reserva está en check-in
      if (reservaData.estado_reserva !== 'checkin') {
        throw new Error(`No se puede hacer check-out de una reserva en estado: ${reservaData.estado_reserva}`);
      }
      
      // Verificar que no se ha hecho check-out previamente
      if (reservaData.fecha_checkout_real) {
        throw new Error('Ya se ha realizado el check-out para esta reserva');
      }
      
      // Obtener estado "checkout"
      const estadoCheckout = await client.query(
        "SELECT id FROM estados_reserva WHERE nombre = 'checkout'"
      );
      
      if (estadoCheckout.rows.length === 0) {
        throw new Error('Estado de check-out no encontrado en la base de datos');
      }
      
      // Actualizar reserva con check-out
      const fechaCheckoutReal = new Date();
      
      await client.query(`
        UPDATE reservas 
        SET estado_id = $1, 
            fecha_checkout_real = $2, 
            usuario_checkout_id = $3,
            notas_checkout = $4,
            gastos_adicionales = $5,
            actualizado_en = CURRENT_TIMESTAMP
        WHERE id = $6
      `, [
        estadoCheckout.rows[0].id,
        fechaCheckoutReal,
        usuarioId,
        notas_checkout,
        gastos_adicionales,
        reservaId
      ]);
      
      // Cambiar estado de la habitación a mantenimiento (para limpieza)
      await client.query(`
        UPDATE habitaciones 
        SET estado = 'mantenimiento', actualizado_en = CURRENT_TIMESTAMP
        WHERE id = $1
      `, [reservaData.habitacion_id]);
      
      // Obtener datos actualizados
      const reservaActualizada = await client.query(`
        SELECT r.id, r.codigo_reserva, r.fecha_checkin, r.fecha_checkout,
               r.fecha_checkin_real, r.fecha_checkout_real,
               r.precio_total, r.gastos_adicionales, r.notas_checkout,
               h.numero as habitacion_numero,
               hu.nombre as huesped_nombre, hu.apellido as huesped_apellido,
               er.nombre as estado_reserva,
               u1.nombre as usuario_checkin_nombre,
               u2.nombre as usuario_checkout_nombre
        FROM reservas r
        JOIN habitaciones h ON r.habitacion_id = h.id
        JOIN huespedes hu ON r.huesped_id = hu.id
        JOIN estados_reserva er ON r.estado_id = er.id
        LEFT JOIN usuarios u1 ON r.usuario_checkin_id = u1.id
        LEFT JOIN usuarios u2 ON r.usuario_checkout_id = u2.id
        WHERE r.id = $1
      `, [reservaId]);
      
      Logger.info(`Check-out realizado: ${reservaData.codigo_reserva}`, {
        reservaId,
        habitacion: reservaData.habitacion_numero,
        huesped: `${reservaData.huesped_nombre} ${reservaData.huesped_apellido}`,
        usuarioId,
        fechaCheckout: fechaCheckoutReal,
        gastos_adicionales
      });
      
      return reservaActualizada.rows[0];
    });
  }
  
  /**
   * Obtener reservas pendientes de check-in (para hoy)
   */
  static async obtenerPendientesCheckin(fecha = null) {
    const fechaConsulta = fecha || new Date().toISOString().split('T')[0];
    
    const consulta = `
      SELECT r.id, r.codigo_reserva, r.fecha_checkin, r.numero_adultos, r.numero_ninos,
             h.numero as habitacion_numero, h.estado as habitacion_estado,
             hu.nombre as huesped_nombre, hu.apellido as huesped_apellido,
             hu.telefono as huesped_telefono, hu.email as huesped_email,
             th.nombre as tipo_habitacion
      FROM reservas r
      JOIN habitaciones h ON r.habitacion_id = h.id
      JOIN tipos_habitacion th ON h.tipo_habitacion_id = th.id
      JOIN huespedes hu ON r.huesped_id = hu.id
      JOIN estados_reserva er ON r.estado_id = er.id
      WHERE er.nombre = 'confirmada'
      AND r.fecha_checkin = $1
      AND r.fecha_checkin_real IS NULL
      ORDER BY r.fecha_checkin, hu.apellido, hu.nombre
    `;
    
    const resultado = await ejecutarConsulta(consulta, [fechaConsulta]);
    return resultado.rows;
  }
  
  /**
   * Obtener reservas pendientes de check-out (para hoy)
   */
  static async obtenerPendientesCheckout(fecha = null) {
    const fechaConsulta = fecha || new Date().toISOString().split('T')[0];
    
    const consulta = `
      SELECT r.id, r.codigo_reserva, r.fecha_checkout, r.fecha_checkin_real,
             r.numero_adultos, r.numero_ninos, r.precio_total,
             h.numero as habitacion_numero,
             hu.nombre as huesped_nombre, hu.apellido as huesped_apellido,
             hu.telefono as huesped_telefono, hu.email as huesped_email,
             th.nombre as tipo_habitacion,
             EXTRACT(DAY FROM (CURRENT_DATE - r.fecha_checkin_real)) as dias_estadia
      FROM reservas r
      JOIN habitaciones h ON r.habitacion_id = h.id
      JOIN tipos_habitacion th ON h.tipo_habitacion_id = th.id
      JOIN huespedes hu ON r.huesped_id = hu.id
      JOIN estados_reserva er ON r.estado_id = er.id
      WHERE er.nombre = 'checkin'
      AND r.fecha_checkout = $1
      AND r.fecha_checkout_real IS NULL
      ORDER BY r.fecha_checkout, hu.apellido, hu.nombre
    `;
    
    const resultado = await ejecutarConsulta(consulta, [fechaConsulta]);
    return resultado.rows;
  }
  
  /**
   * Obtener huéspedes actualmente en el hotel
   */
  static async obtenerHuespedesActivos() {
    const consulta = `
      SELECT r.id, r.codigo_reserva, r.fecha_checkin_real, r.fecha_checkout,
               r.numero_adultos, r.numero_ninos, (r.numero_adultos + r.numero_ninos) as numero_personas_real,
             h.numero as habitacion_numero,
             hu.nombre as huesped_nombre, hu.apellido as huesped_apellido,
             hu.telefono as huesped_telefono, hu.email as huesped_email,
             th.nombre as tipo_habitacion,
             EXTRACT(DAY FROM (CURRENT_DATE - r.fecha_checkin_real)) as dias_estadia
      FROM reservas r
      JOIN habitaciones h ON r.habitacion_id = h.id
      JOIN tipos_habitacion th ON h.tipo_habitacion_id = th.id
      JOIN huespedes hu ON r.huesped_id = hu.id
      JOIN estados_reserva er ON r.estado_id = er.id
      WHERE er.nombre = 'checkin'
      ORDER BY h.numero
    `;
    
    const resultado = await ejecutarConsulta(consulta);
    return resultado.rows;
  }
  
  /**
   * Obtener estadísticas de check-in/check-out
   */
  static async obtenerEstadisticas(fecha = null) {
    const fechaConsulta = fecha || new Date().toISOString().split('T')[0];
    
    const consulta = `
      SELECT 
        COUNT(CASE WHEN er.nombre = 'confirmada' AND r.fecha_checkin = $1 THEN 1 END) as checkins_pendientes,
        COUNT(CASE WHEN er.nombre = 'checkin' AND r.fecha_checkout = $1 THEN 1 END) as checkouts_pendientes,
        COUNT(CASE WHEN er.nombre = 'checkin' THEN 1 END) as huespedes_activos,
        COUNT(CASE WHEN er.nombre = 'checkin' AND r.fecha_checkin_real::date = $1 THEN 1 END) as checkins_hoy,
        COUNT(CASE WHEN er.nombre = 'checkout' AND r.fecha_checkout_real::date = $1 THEN 1 END) as checkouts_hoy
      FROM reservas r
      JOIN estados_reserva er ON r.estado_id = er.id
    `;
    
    const resultado = await ejecutarConsulta(consulta, [fechaConsulta]);
    return resultado.rows[0];
  }
}

module.exports = CheckinModelo;
