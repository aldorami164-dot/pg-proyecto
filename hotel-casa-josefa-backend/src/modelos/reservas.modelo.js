const { ejecutarConsulta, ejecutarTransaccion } = require('../configuracion/db');
const { v4: uuidv4 } = require('uuid');
const Logger = require('../utilidades/logger');

class ReservasModelo {
  /**
   * Obtener todas las reservas con paginación y filtros
   */
  static async obtenerTodas(offset = 0, limite = 20, filtros = {}) {
    let consulta = `
      SELECT r.id, r.codigo_reserva, r.fecha_checkin, r.fecha_checkout, 
             r.fecha_reserva, r.numero_adultos, r.numero_ninos, r.precio_total,
             r.anticipo, r.canal_reserva, r.notas_especiales,
             r.fecha_checkin_real, r.fecha_checkout_real, r.creado_en,
             h.id as huesped_id, h.nombre as huesped_nombre, h.apellido as huesped_apellido,
             h.email as huesped_email, h.telefono as huesped_telefono,
             hab.id as habitacion_id, hab.numero as habitacion_numero,
             th.nombre as tipo_habitacion, th.precio_base,
             er.nombre as estado_reserva, er.color as estado_color,
             u1.nombre as usuario_registro_nombre,
             u2.nombre as usuario_checkin_nombre,
             u3.nombre as usuario_checkout_nombre
      FROM reservas r
      JOIN huespedes h ON r.huesped_id = h.id
      JOIN habitaciones hab ON r.habitacion_id = hab.id
      JOIN tipos_habitacion th ON hab.tipo_habitacion_id = th.id
      JOIN estados_reserva er ON r.estado_id = er.id
      LEFT JOIN usuarios u1 ON r.usuario_registro_id = u1.id
      LEFT JOIN usuarios u2 ON r.usuario_checkin_id = u2.id
      LEFT JOIN usuarios u3 ON r.usuario_checkout_id = u3.id
    `;
    
    const condiciones = [];
    const parametros = [];
    let contador = 1;
    
    // Filtros
    if (filtros.estado_id) {
      condiciones.push(`r.estado_id = $${contador++}`);
      parametros.push(filtros.estado_id);
    }
    
    if (filtros.habitacion_id) {
      condiciones.push(`r.habitacion_id = $${contador++}`);
      parametros.push(filtros.habitacion_id);
    }
    
    if (filtros.huesped_id) {
      condiciones.push(`r.huesped_id = $${contador++}`);
      parametros.push(filtros.huesped_id);
    }
    
    if (filtros.fecha_desde) {
      condiciones.push(`r.fecha_checkin >= $${contador++}`);
      parametros.push(filtros.fecha_desde);
    }
    
    if (filtros.fecha_hasta) {
      condiciones.push(`r.fecha_checkout <= $${contador++}`);
      parametros.push(filtros.fecha_hasta);
    }
    
    if (filtros.canal_reserva) {
      condiciones.push(`r.canal_reserva = $${contador++}`);
      parametros.push(filtros.canal_reserva);
    }
    
    if (filtros.busqueda) {
      condiciones.push(`(r.codigo_reserva ILIKE $${contador} OR h.nombre ILIKE $${contador} 
                        OR h.apellido ILIKE $${contador} OR hab.numero ILIKE $${contador})`);
      parametros.push(`%${filtros.busqueda}%`);
      contador++;
    }
    
    if (condiciones.length > 0) {
      consulta += ` WHERE ${condiciones.join(' AND ')}`;
    }
    
    consulta += ` ORDER BY r.fecha_reserva DESC LIMIT $${contador} OFFSET $${contador + 1}`;
    parametros.push(limite, offset);
    
    const resultado = await ejecutarConsulta(consulta, parametros);
    
    // Contar total
    let consultaTotal = `
      SELECT COUNT(*) 
      FROM reservas r
      JOIN huespedes h ON r.huesped_id = h.id
      JOIN habitaciones hab ON r.habitacion_id = hab.id
      JOIN estados_reserva er ON r.estado_id = er.id
    `;
    
    if (condiciones.length > 0) {
      consultaTotal += ` WHERE ${condiciones.join(' AND ')}`;
    }
    
    const total = await ejecutarConsulta(consultaTotal, parametros.slice(0, -2));
    
    return {
      reservas: resultado.rows,
      total: parseInt(total.rows[0].count)
    };
  }
  
  /**
   * Obtener reserva por ID
   */
  static async obtenerPorId(id) {
    const consulta = `
      SELECT r.id, r.codigo_reserva, r.fecha_checkin, r.fecha_checkout, 
             r.fecha_reserva, r.numero_adultos, r.numero_ninos, r.precio_total,
             r.anticipo, r.canal_reserva, r.notas_especiales,
             r.fecha_checkin_real, r.fecha_checkout_real, r.creado_en, r.actualizado_en,
             h.id as huesped_id, h.nombre as huesped_nombre, h.apellido as huesped_apellido,
             h.email as huesped_email, h.telefono as huesped_telefono, h.documento_identidad,
             hab.id as habitacion_id, hab.numero as habitacion_numero,
             th.nombre as tipo_habitacion, th.precio_base, th.capacidad_maxima,
             er.id as estado_id, er.nombre as estado_reserva, er.color as estado_color,
             u1.nombre as usuario_registro_nombre,
             u2.nombre as usuario_checkin_nombre,
             u3.nombre as usuario_checkout_nombre
      FROM reservas r
      JOIN huespedes h ON r.huesped_id = h.id
      JOIN habitaciones hab ON r.habitacion_id = hab.id
      JOIN tipos_habitacion th ON hab.tipo_habitacion_id = th.id
      JOIN estados_reserva er ON r.estado_id = er.id
      LEFT JOIN usuarios u1 ON r.usuario_registro_id = u1.id
      LEFT JOIN usuarios u2 ON r.usuario_checkin_id = u2.id
      LEFT JOIN usuarios u3 ON r.usuario_checkout_id = u3.id
      WHERE r.id = $1
    `;
    
    const resultado = await ejecutarConsulta(consulta, [id]);
    return resultado.rows[0] || null;
  }
  
  /**
   * Obtener reserva por código
   */
  static async obtenerPorCodigo(codigo) {
    const consulta = `
      SELECT r.id, r.codigo_reserva, r.fecha_checkin, r.fecha_checkout, 
             r.fecha_reserva, r.numero_adultos, r.numero_ninos, r.precio_total,
             r.anticipo, r.canal_reserva, r.notas_especiales,
             r.fecha_checkin_real, r.fecha_checkout_real,
             h.nombre as huesped_nombre, h.apellido as huesped_apellido,
             hab.numero as habitacion_numero,
             er.nombre as estado_reserva
      FROM reservas r
      JOIN huespedes h ON r.huesped_id = h.id
      JOIN habitaciones hab ON r.habitacion_id = hab.id
      JOIN estados_reserva er ON r.estado_id = er.id
      WHERE r.codigo_reserva = $1
    `;
    
    const resultado = await ejecutarConsulta(consulta, [codigo]);
    return resultado.rows[0] || null;
  }
  
  /**
   * Crear nueva reserva
   */
  static async crear(datosReserva, usuarioId) {
    const { 
      huesped_id, habitacion_id, fecha_checkin, fecha_checkout, 
      numero_adultos, numero_ninos = 0, anticipo = 0, 
      canal_reserva, notas_especiales 
    } = datosReserva;
    
    return await ejecutarTransaccion(async (client) => {
      // Verificar que el huésped existe
      const huesped = await client.query('SELECT id FROM huespedes WHERE id = $1', [huesped_id]);
      if (huesped.rows.length === 0) {
        throw new Error('Huésped no encontrado');
      }
      
      // Verificar que la habitación existe y está activa
      const habitacion = await client.query(
        'SELECT id, activa FROM habitaciones WHERE id = $1',
        [habitacion_id]
      );
      if (habitacion.rows.length === 0) {
        throw new Error('Habitación no encontrada');
      }
      if (!habitacion.rows[0].activa) {
        throw new Error('La habitación no está activa');
      }
      
      // Verificar disponibilidad de la habitación en las fechas
      const conflictos = await client.query(`
        SELECT COUNT(*) FROM reservas 
        WHERE habitacion_id = $1 
        AND estado_id IN (SELECT id FROM estados_reserva WHERE nombre IN ('confirmada', 'checkin'))
        AND (
          (fecha_checkin <= $2 AND fecha_checkout > $2) OR
          (fecha_checkin < $3 AND fecha_checkout >= $3) OR
          (fecha_checkin >= $2 AND fecha_checkout <= $3)
        )
      `, [habitacion_id, fecha_checkin, fecha_checkout]);
      
      if (parseInt(conflictos.rows[0].count) > 0) {
        throw new Error('La habitación no está disponible en las fechas seleccionadas');
      }
      
      // Generar código único de reserva
      const codigoReserva = `RES-${Date.now()}-${Math.random().toString(36).substr(2, 4).toUpperCase()}`;
      
      // Obtener estado "confirmada"
      const estadoConfirmada = await client.query(
        "SELECT id FROM estados_reserva WHERE nombre = 'confirmada'"
      );
      
      // Insertar reserva (precio_total se calcula automáticamente por trigger)
      const consulta = `
        INSERT INTO reservas (
          codigo_reserva, huesped_id, habitacion_id, fecha_checkin, fecha_checkout,
          numero_adultos, numero_ninos, anticipo, estado_id, canal_reserva,
          notas_especiales, usuario_registro_id
        )
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
        RETURNING id, codigo_reserva, precio_total, creado_en
      `;
      
      const resultado = await client.query(consulta, [
        codigoReserva, huesped_id, habitacion_id, fecha_checkin, fecha_checkout,
        numero_adultos, numero_ninos, anticipo, estadoConfirmada.rows[0].id,
        canal_reserva, notas_especiales, usuarioId
      ]);
      
      // Obtener datos completos de la reserva creada
      const reservaCompleta = await client.query(`
        SELECT r.id, r.codigo_reserva, r.fecha_checkin, r.fecha_checkout, 
               r.numero_adultos, r.numero_ninos, r.precio_total, r.anticipo,
               r.canal_reserva, r.notas_especiales, r.creado_en,
               h.nombre as huesped_nombre, h.apellido as huesped_apellido,
               hab.numero as habitacion_numero,
               er.nombre as estado_reserva
        FROM reservas r
        JOIN huespedes h ON r.huesped_id = h.id
        JOIN habitaciones hab ON r.habitacion_id = hab.id
        JOIN estados_reserva er ON r.estado_id = er.id
        WHERE r.id = $1
      `, [resultado.rows[0].id]);
      
      Logger.info(`Reserva creada: ${codigoReserva}`, { 
        id: resultado.rows[0].id,
        huesped_id,
        habitacion_id 
      });
      
      return reservaCompleta.rows[0];
    });
  }
  
  /**
   * Actualizar reserva
   */
  static async actualizar(id, datosReserva, usuarioId) {
    const { 
      huesped_id, habitacion_id, fecha_checkin, fecha_checkout, 
      numero_adultos, numero_ninos, anticipo, canal_reserva, 
      notas_especiales, estado_id 
    } = datosReserva;
    
    return await ejecutarTransaccion(async (client) => {
      // Verificar que la reserva existe
      const reservaExiste = await client.query('SELECT id, estado_id FROM reservas WHERE id = $1', [id]);
      if (reservaExiste.rows.length === 0) {
        throw new Error('Reserva no encontrada');
      }
      
      // No permitir modificar reservas ya finalizadas
      const estadosFinales = await client.query(
        "SELECT id FROM estados_reserva WHERE nombre IN ('checkout', 'cancelada')"
      );
      const idsEstadosFinales = estadosFinales.rows.map(e => e.id);
      
      if (idsEstadosFinales.includes(reservaExiste.rows[0].estado_id)) {
        throw new Error('No se puede modificar una reserva finalizada');
      }
      
      // Construir consulta dinámica
      const campos = [];
      const valores = [];
      let contador = 1;
      
      if (huesped_id) {
        // Verificar que el huésped existe
        const huesped = await client.query('SELECT id FROM huespedes WHERE id = $1', [huesped_id]);
        if (huesped.rows.length === 0) {
          throw new Error('Huésped no encontrado');
        }
        campos.push(`huesped_id = $${contador++}`);
        valores.push(huesped_id);
      }
      
      if (habitacion_id) {
        // Verificar habitación y disponibilidad
        const habitacion = await client.query(
          'SELECT id, activa FROM habitaciones WHERE id = $1',
          [habitacion_id]
        );
        if (habitacion.rows.length === 0) {
          throw new Error('Habitación no encontrada');
        }
        if (!habitacion.rows[0].activa) {
          throw new Error('La habitación no está activa');
        }
        
        campos.push(`habitacion_id = $${contador++}`);
        valores.push(habitacion_id);
      }
      
      if (fecha_checkin) {
        campos.push(`fecha_checkin = $${contador++}`);
        valores.push(fecha_checkin);
      }
      
      if (fecha_checkout) {
        campos.push(`fecha_checkout = $${contador++}`);
        valores.push(fecha_checkout);
      }
      
      if (numero_adultos) {
        campos.push(`numero_adultos = $${contador++}`);
        valores.push(numero_adultos);
      }
      
      if (numero_ninos !== undefined) {
        campos.push(`numero_ninos = $${contador++}`);
        valores.push(numero_ninos);
      }
      
      if (anticipo !== undefined) {
        campos.push(`anticipo = $${contador++}`);
        valores.push(anticipo);
      }
      
      if (canal_reserva) {
        campos.push(`canal_reserva = $${contador++}`);
        valores.push(canal_reserva);
      }
      
      if (notas_especiales !== undefined) {
        campos.push(`notas_especiales = $${contador++}`);
        valores.push(notas_especiales);
      }
      
      if (estado_id) {
        // Verificar que el estado existe
        const estado = await client.query('SELECT id FROM estados_reserva WHERE id = $1', [estado_id]);
        if (estado.rows.length === 0) {
          throw new Error('Estado de reserva no encontrado');
        }
        campos.push(`estado_id = $${contador++}`);
        valores.push(estado_id);
      }
      
      if (campos.length === 0) {
        throw new Error('No hay campos para actualizar');
      }
      
      valores.push(id);
      
      const consulta = `
        UPDATE reservas 
        SET ${campos.join(', ')}, actualizado_en = CURRENT_TIMESTAMP
        WHERE id = $${contador}
        RETURNING id
      `;
      
      await client.query(consulta, valores);
      
      // Obtener datos actualizados
      const reservaActualizada = await client.query(`
        SELECT r.id, r.codigo_reserva, r.fecha_checkin, r.fecha_checkout, 
               r.numero_adultos, r.numero_ninos, r.precio_total, r.anticipo,
               r.canal_reserva, r.notas_especiales, r.actualizado_en,
               h.nombre as huesped_nombre, h.apellido as huesped_apellido,
               hab.numero as habitacion_numero,
               er.nombre as estado_reserva
        FROM reservas r
        JOIN huespedes h ON r.huesped_id = h.id
        JOIN habitaciones hab ON r.habitacion_id = hab.id
        JOIN estados_reserva er ON r.estado_id = er.id
        WHERE r.id = $1
      `, [id]);
      
      Logger.info(`Reserva actualizada: ${id}`, { usuarioId, cambios: datosReserva });
      
      return reservaActualizada.rows[0];
    });
  }
  
  /**
   * Cancelar reserva
   */
  static async cancelar(id, usuarioId) {
    return await ejecutarTransaccion(async (client) => {
      // Obtener estado "cancelada"
      const estadoCancelada = await client.query(
        "SELECT id FROM estados_reserva WHERE nombre = 'cancelada'"
      );
      
      const consulta = `
        UPDATE reservas 
        SET estado_id = $1, actualizado_en = CURRENT_TIMESTAMP
        WHERE id = $2
        RETURNING id, codigo_reserva
      `;
      
      const resultado = await client.query(consulta, [estadoCancelada.rows[0].id, id]);
      
      if (resultado.rows.length === 0) {
        throw new Error('Reserva no encontrada');
      }
      
      Logger.info(`Reserva cancelada: ${resultado.rows[0].codigo_reserva}`, { id, usuarioId });
      
      return resultado.rows[0];
    });
  }
  
  /**
   * Obtener estados de reserva
   */
  static async obtenerEstados() {
    const consulta = `
      SELECT id, nombre, descripcion, color
      FROM estados_reserva
      ORDER BY 
        CASE nombre 
          WHEN 'pendiente' THEN 1
          WHEN 'confirmada' THEN 2
          WHEN 'checkin' THEN 3
          WHEN 'checkout' THEN 4
          WHEN 'cancelada' THEN 5
          WHEN 'no_show' THEN 6
          ELSE 7
        END
    `;
    
    const resultado = await ejecutarConsulta(consulta);
    return resultado.rows;
  }
  
  /**
   * Obtener reservas por fecha (para dashboard)
   */
  static async obtenerPorFecha(fecha) {
    const consulta = `
      SELECT r.id, r.codigo_reserva, r.fecha_checkin, r.fecha_checkout,
             r.numero_adultos, r.numero_ninos,
             h.nombre as huesped_nombre, h.apellido as huesped_apellido,
             hab.numero as habitacion_numero,
             er.nombre as estado_reserva, er.color as estado_color
      FROM reservas r
      JOIN huespedes h ON r.huesped_id = h.id
      JOIN habitaciones hab ON r.habitacion_id = hab.id
      JOIN estados_reserva er ON r.estado_id = er.id
      WHERE $1 BETWEEN r.fecha_checkin AND r.fecha_checkout
      AND er.nombre IN ('confirmada', 'checkin')
      ORDER BY hab.numero
    `;
    
    const resultado = await ejecutarConsulta(consulta, [fecha]);
    return resultado.rows;
  }
}

module.exports = ReservasModelo;
