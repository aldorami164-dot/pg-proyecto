const { ejecutarConsulta, ejecutarTransaccion } = require('../configuracion/db');
const Logger = require('../utilidades/logger');

class RetroalimentacionModelo {
  /**
   * Obtener toda la retroalimentación con paginación y filtros
   */
  static async obtenerToda(offset = 0, limite = 20, filtros = {}) {
    let consulta = `
      SELECT rf.id, rf.nombre, rf.email, rf.puntuacion, rf.comentarios, 
             rf.categoria, rf.fecha_envio, rf.ip_address, rf.respondido,
             rf.fecha_respuesta, rf.respuesta,
             r.codigo_reserva, r.fecha_checkin, r.fecha_checkout,
             h.numero as habitacion_numero,
             hu.nombre as huesped_nombre, hu.apellido as huesped_apellido,
             u.nombre as usuario_respuesta_nombre
      FROM retroalimentacion rf
      LEFT JOIN reservas r ON rf.reserva_id = r.id
      LEFT JOIN habitaciones h ON rf.habitacion_id = h.id
      LEFT JOIN huespedes hu ON r.huesped_id = hu.id
      LEFT JOIN usuarios u ON rf.usuario_respuesta_id = u.id
    `;
    
    const condiciones = [];
    const parametros = [];
    let contador = 1;
    
    // Filtros
    if (filtros.puntuacion) {
      condiciones.push(`rf.puntuacion = $${contador++}`);
      parametros.push(filtros.puntuacion);
    }
    
    if (filtros.categoria) {
      condiciones.push(`rf.categoria = $${contador++}`);
      parametros.push(filtros.categoria);
    }
    
    if (filtros.respondido !== undefined) {
      condiciones.push(`rf.respondido = $${contador++}`);
      parametros.push(filtros.respondido);
    }
    
    if (filtros.habitacion_id) {
      condiciones.push(`rf.habitacion_id = $${contador++}`);
      parametros.push(filtros.habitacion_id);
    }
    
    if (filtros.fecha_desde) {
      condiciones.push(`rf.fecha_envio >= $${contador++}`);
      parametros.push(filtros.fecha_desde);
    }
    
    if (filtros.fecha_hasta) {
      condiciones.push(`rf.fecha_envio <= $${contador++}`);
      parametros.push(filtros.fecha_hasta);
    }
    
    if (filtros.busqueda) {
      condiciones.push(`(rf.nombre ILIKE $${contador} OR rf.email ILIKE $${contador} 
                        OR rf.comentarios ILIKE $${contador} OR h.numero ILIKE $${contador})`);
      parametros.push(`%${filtros.busqueda}%`);
      contador++;
    }
    
    if (condiciones.length > 0) {
      consulta += ` WHERE ${condiciones.join(' AND ')}`;
    }
    
    consulta += ` ORDER BY rf.fecha_envio DESC LIMIT $${contador} OFFSET $${contador + 1}`;
    parametros.push(limite, offset);
    
    const resultado = await ejecutarConsulta(consulta, parametros);
    
    // Contar total
    let consultaTotal = `
      SELECT COUNT(*) 
      FROM retroalimentacion rf
      LEFT JOIN reservas r ON rf.reserva_id = r.id
      LEFT JOIN habitaciones h ON rf.habitacion_id = h.id
    `;
    
    if (condiciones.length > 0) {
      consultaTotal += ` WHERE ${condiciones.join(' AND ')}`;
    }
    
    const total = await ejecutarConsulta(consultaTotal, parametros.slice(0, -2));
    
    return {
      retroalimentacion: resultado.rows,
      total: parseInt(total.rows[0].count)
    };
  }
  
  /**
   * Obtener retroalimentación por ID
   */
  static async obtenerPorId(id) {
    const consulta = `
      SELECT rf.id, rf.nombre, rf.email, rf.puntuacion, rf.comentarios, 
             rf.categoria, rf.fecha_envio, rf.ip_address, rf.respondido,
             rf.fecha_respuesta, rf.respuesta,
             r.id as reserva_id, r.codigo_reserva, r.fecha_checkin, r.fecha_checkout,
             h.id as habitacion_id, h.numero as habitacion_numero,
             hu.nombre as huesped_nombre, hu.apellido as huesped_apellido,
             u.nombre as usuario_respuesta_nombre
      FROM retroalimentacion rf
      LEFT JOIN reservas r ON rf.reserva_id = r.id
      LEFT JOIN habitaciones h ON rf.habitacion_id = h.id
      LEFT JOIN huespedes hu ON r.huesped_id = hu.id
      LEFT JOIN usuarios u ON rf.usuario_respuesta_id = u.id
      WHERE rf.id = $1
    `;
    
    const resultado = await ejecutarConsulta(consulta, [id]);
    return resultado.rows[0] || null;
  }
  
  /**
   * Crear nueva retroalimentación (desde frontend QR)
   */
  static async crear(datosRetroalimentacion, ipAddress) {
    const { 
      reserva_id, habitacion_id, nombre, email, puntuacion, 
      comentarios, categoria = 'general' 
    } = datosRetroalimentacion;
    
    return await ejecutarTransaccion(async (client) => {
      // Verificar que la reserva existe si se proporciona
      if (reserva_id) {
        const reserva = await client.query('SELECT id FROM reservas WHERE id = $1', [reserva_id]);
        if (reserva.rows.length === 0) {
          throw new Error('Reserva no encontrada');
        }
      }
      
      // Verificar que la habitación existe si se proporciona
      if (habitacion_id) {
        const habitacion = await client.query('SELECT id FROM habitaciones WHERE id = $1', [habitacion_id]);
        if (habitacion.rows.length === 0) {
          throw new Error('Habitación no encontrada');
        }
      }
      
      const consulta = `
        INSERT INTO retroalimentacion (
          reserva_id, habitacion_id, nombre, email, puntuacion, 
          comentarios, categoria, ip_address
        )
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
        RETURNING id, nombre, email, puntuacion, comentarios, categoria, fecha_envio
      `;
      
      const resultado = await client.query(consulta, [
        reserva_id, habitacion_id, nombre, email, puntuacion,
        comentarios, categoria, ipAddress
      ]);
      
      Logger.info(`Retroalimentación creada: ${nombre}`, { 
        id: resultado.rows[0].id,
        puntuacion,
        categoria 
      });
      
      return resultado.rows[0];
    });
  }
  
  /**
   * Responder retroalimentación (solo administradores)
   */
  static async responder(id, respuesta, usuarioId) {
    const consulta = `
      UPDATE retroalimentacion 
      SET respuesta = $1, respondido = true, fecha_respuesta = CURRENT_TIMESTAMP,
          usuario_respuesta_id = $2
      WHERE id = $3
      RETURNING id, nombre, email, puntuacion, respuesta, fecha_respuesta
    `;
    
    const resultado = await ejecutarConsulta(consulta, [respuesta, usuarioId, id]);
    
    if (resultado.rows.length === 0) {
      throw new Error('Retroalimentación no encontrada');
    }
    
    Logger.info(`Retroalimentación respondida: ${id}`, { usuarioId });
    
    return resultado.rows[0];
  }
  
  /**
   * Eliminar retroalimentación
   */
  static async eliminar(id) {
    const consulta = `
      DELETE FROM retroalimentacion 
      WHERE id = $1
      RETURNING id, nombre, email
    `;
    
    const resultado = await ejecutarConsulta(consulta, [id]);
    
    if (resultado.rows.length === 0) {
      throw new Error('Retroalimentación no encontrada');
    }
    
    Logger.info(`Retroalimentación eliminada: ${resultado.rows[0].nombre}`, { id });
    return resultado.rows[0];
  }
  
  /**
   * Obtener estadísticas de retroalimentación
   */
  static async obtenerEstadisticas() {
    const consulta = `
      SELECT 
        COUNT(*) as total_retroalimentacion,
        COUNT(CASE WHEN respondido = true THEN 1 END) as respondidas,
        COUNT(CASE WHEN respondido = false THEN 1 END) as pendientes,
        AVG(puntuacion) as puntuacion_promedio,
        COUNT(CASE WHEN puntuacion = 5 THEN 1 END) as puntuacion_5,
        COUNT(CASE WHEN puntuacion = 4 THEN 1 END) as puntuacion_4,
        COUNT(CASE WHEN puntuacion = 3 THEN 1 END) as puntuacion_3,
        COUNT(CASE WHEN puntuacion = 2 THEN 1 END) as puntuacion_2,
        COUNT(CASE WHEN puntuacion = 1 THEN 1 END) as puntuacion_1,
        COUNT(DISTINCT categoria) as categorias_diferentes
      FROM retroalimentacion
    `;
    
    const resultado = await ejecutarConsulta(consulta);
    return resultado.rows[0];
  }
  
  /**
   * Obtener retroalimentación por habitación
   */
  static async obtenerPorHabitacion(habitacionId, limite = 10) {
    const consulta = `
      SELECT rf.id, rf.nombre, rf.puntuacion, rf.comentarios, 
             rf.categoria, rf.fecha_envio, rf.respondido,
             r.codigo_reserva, r.fecha_checkin, r.fecha_checkout
      FROM retroalimentacion rf
      LEFT JOIN reservas r ON rf.reserva_id = r.id
      WHERE rf.habitacion_id = $1
      ORDER BY rf.fecha_envio DESC
      LIMIT $2
    `;
    
    const resultado = await ejecutarConsulta(consulta, [habitacionId, limite]);
    return resultado.rows;
  }
  
  /**
   * Obtener categorías de retroalimentación
   */
  static async obtenerCategorias() {
    const consulta = `
      SELECT DISTINCT categoria
      FROM retroalimentacion
      WHERE categoria IS NOT NULL AND categoria != ''
      ORDER BY categoria
    `;
    
    const resultado = await ejecutarConsulta(consulta);
    return resultado.rows.map(row => row.categoria);
  }
  
  /**
   * Obtener retroalimentación reciente (para dashboard)
   */
  static async obtenerReciente(limite = 5) {
    const consulta = `
      SELECT rf.id, rf.nombre, rf.puntuacion, rf.comentarios, 
             rf.categoria, rf.fecha_envio, rf.respondido,
             h.numero as habitacion_numero
      FROM retroalimentacion rf
      LEFT JOIN habitaciones h ON rf.habitacion_id = h.id
      ORDER BY rf.fecha_envio DESC
      LIMIT $1
    `;
    
    const resultado = await ejecutarConsulta(consulta, [limite]);
    return resultado.rows;
  }
}

module.exports = RetroalimentacionModelo;
