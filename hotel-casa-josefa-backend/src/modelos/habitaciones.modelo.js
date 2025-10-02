const { ejecutarConsulta, ejecutarTransaccion } = require('../configuracion/db');
const { generarQRHabitacion } = require('../utilidades/qr');
const Logger = require('../utilidades/logger');

class HabitacionesModelo {
  /**
   * Obtener todas las habitaciones con información del tipo
   */
  static async obtenerTodas(offset = 0, limite = 50, filtros = {}) {
    let consulta = `
      SELECT h.id, h.numero, h.piso, h.estado, h.descripcion, h.tiene_qr, 
             h.codigo_qr, h.activa, h.creado_en, h.actualizado_en,
             th.nombre as tipo_nombre, th.descripcion as tipo_descripcion,
             th.capacidad_maxima, th.precio_base, th.amenidades
      FROM habitaciones h
      JOIN tipos_habitacion th ON h.tipo_habitacion_id = th.id
    `;
    
    const condiciones = [];
    const parametros = [];
    let contador = 1;
    
    // Filtros
    if (filtros.estado) {
      condiciones.push(`h.estado = $${contador++}`);
      parametros.push(filtros.estado);
    }
    
    if (filtros.tipo_habitacion_id) {
      condiciones.push(`h.tipo_habitacion_id = $${contador++}`);
      parametros.push(filtros.tipo_habitacion_id);
    }
    
    if (filtros.piso) {
      condiciones.push(`h.piso = $${contador++}`);
      parametros.push(filtros.piso);
    }
    
    if (filtros.activa !== undefined) {
      condiciones.push(`h.activa = $${contador++}`);
      parametros.push(filtros.activa);
    }
    
    if (filtros.busqueda) {
      condiciones.push(`(h.numero ILIKE $${contador} OR h.descripcion ILIKE $${contador})`);
      parametros.push(`%${filtros.busqueda}%`);
      contador++;
    }
    
    if (condiciones.length > 0) {
      consulta += ` WHERE ${condiciones.join(' AND ')}`;
    }
    
    consulta += ` ORDER BY h.numero LIMIT $${contador} OFFSET $${contador + 1}`;
    parametros.push(limite, offset);
    
    const resultado = await ejecutarConsulta(consulta, parametros);
    
    // Contar total
    let consultaTotal = `
      SELECT COUNT(*) 
      FROM habitaciones h 
      JOIN tipos_habitacion th ON h.tipo_habitacion_id = th.id
    `;
    
    if (condiciones.length > 0) {
      consultaTotal += ` WHERE ${condiciones.join(' AND ')}`;
    }
    
    const total = await ejecutarConsulta(consultaTotal, parametros.slice(0, -2));
    
    return {
      habitaciones: resultado.rows,
      total: parseInt(total.rows[0].count)
    };
  }
  
  /**
   * Obtener habitación por ID
   */
  static async obtenerPorId(id) {
    const consulta = `
      SELECT h.id, h.numero, h.piso, h.estado, h.descripcion, h.tiene_qr, 
             h.codigo_qr, h.activa, h.creado_en, h.actualizado_en,
             th.id as tipo_id, th.nombre as tipo_nombre, th.descripcion as tipo_descripcion,
             th.capacidad_maxima, th.precio_base, th.amenidades
      FROM habitaciones h
      JOIN tipos_habitacion th ON h.tipo_habitacion_id = th.id
      WHERE h.id = $1
    `;
    
    const resultado = await ejecutarConsulta(consulta, [id]);
    return resultado.rows[0] || null;
  }
  
  /**
   * Obtener habitación por número
   */
  static async obtenerPorNumero(numero) {
    const consulta = `
      SELECT h.id, h.numero, h.piso, h.estado, h.descripcion, h.tiene_qr, 
             h.codigo_qr, h.activa, h.creado_en, h.actualizado_en,
             th.id as tipo_id, th.nombre as tipo_nombre, th.descripcion as tipo_descripcion,
             th.capacidad_maxima, th.precio_base, th.amenidades
      FROM habitaciones h
      JOIN tipos_habitacion th ON h.tipo_habitacion_id = th.id
      WHERE h.numero = $1
    `;
    
    const resultado = await ejecutarConsulta(consulta, [numero]);
    return resultado.rows[0] || null;
  }
  
  /**
   * Crear nueva habitación
   */
  static async crear(datosHabitacion) {
    const { numero, tipo_habitacion_id, piso, estado = 'disponible', descripcion } = datosHabitacion;
    
    return await ejecutarTransaccion(async (client) => {
      // Verificar que el tipo de habitación existe
      const tipoExiste = await client.query(
        'SELECT id FROM tipos_habitacion WHERE id = $1 AND activo = true',
        [tipo_habitacion_id]
      );
      
      if (tipoExiste.rows.length === 0) {
        throw new Error('El tipo de habitación especificado no existe o está inactivo');
      }
      
      // Insertar habitación
      const consulta = `
        INSERT INTO habitaciones (numero, tipo_habitacion_id, piso, estado, descripcion)
        VALUES ($1, $2, $3, $4, $5)
        RETURNING id, numero, piso, estado, descripcion, tiene_qr, codigo_qr, activa, creado_en
      `;
      
      const resultado = await client.query(consulta, [
        numero, tipo_habitacion_id, piso, estado, descripcion
      ]);
      
      // Obtener datos completos
      const habitacionCompleta = await client.query(`
        SELECT h.id, h.numero, h.piso, h.estado, h.descripcion, h.tiene_qr, 
               h.codigo_qr, h.activa, h.creado_en,
               th.nombre as tipo_nombre, th.capacidad_maxima, th.precio_base
        FROM habitaciones h
        JOIN tipos_habitacion th ON h.tipo_habitacion_id = th.id
        WHERE h.id = $1
      `, [resultado.rows[0].id]);
      
      Logger.info(`Habitación creada: ${numero}`, { id: resultado.rows[0].id });
      
      return habitacionCompleta.rows[0];
    });
  }
  
  /**
   * Actualizar habitación
   */
  static async actualizar(id, datosHabitacion) {
    const { numero, tipo_habitacion_id, piso, descripcion } = datosHabitacion;
    
    return await ejecutarTransaccion(async (client) => {
      // Verificar que la habitación existe
      const habitacionExiste = await client.query('SELECT id FROM habitaciones WHERE id = $1', [id]);
      if (habitacionExiste.rows.length === 0) {
        throw new Error('Habitación no encontrada');
      }
      
      // Si se especifica tipo_habitacion_id, verificar que existe
      if (tipo_habitacion_id) {
        const tipoExiste = await client.query(
          'SELECT id FROM tipos_habitacion WHERE id = $1 AND activo = true',
          [tipo_habitacion_id]
        );
        if (tipoExiste.rows.length === 0) {
          throw new Error('El tipo de habitación especificado no existe o está inactivo');
        }
      }
      
      // Construir consulta dinámica
      const campos = [];
      const valores = [];
      let contador = 1;
      
      if (numero) {
        campos.push(`numero = $${contador++}`);
        valores.push(numero);
      }
      if (tipo_habitacion_id) {
        campos.push(`tipo_habitacion_id = $${contador++}`);
        valores.push(tipo_habitacion_id);
      }
      if (piso) {
        campos.push(`piso = $${contador++}`);
        valores.push(piso);
      }
      if (descripcion !== undefined) {
        campos.push(`descripcion = $${contador++}`);
        valores.push(descripcion);
      }
      
      if (campos.length === 0) {
        throw new Error('No hay campos para actualizar');
      }
      
      valores.push(id);
      
      const consulta = `
        UPDATE habitaciones 
        SET ${campos.join(', ')}, actualizado_en = CURRENT_TIMESTAMP
        WHERE id = $${contador}
        RETURNING id
      `;
      
      await client.query(consulta, valores);
      
      // Obtener datos actualizados
      const habitacionActualizada = await client.query(`
        SELECT h.id, h.numero, h.piso, h.estado, h.descripcion, h.tiene_qr, 
               h.codigo_qr, h.activa, h.creado_en, h.actualizado_en,
               th.nombre as tipo_nombre, th.capacidad_maxima, th.precio_base
        FROM habitaciones h
        JOIN tipos_habitacion th ON h.tipo_habitacion_id = th.id
        WHERE h.id = $1
      `, [id]);
      
      Logger.info(`Habitación actualizada: ${id}`, datosHabitacion);
      
      return habitacionActualizada.rows[0];
    });
  }
  
  /**
   * Cambiar estado de habitación
   */
  static async cambiarEstado(id, nuevoEstado) {
    const estadosValidos = ['disponible', 'ocupada', 'mantenimiento', 'limpieza', 'fuera_servicio'];
    
    if (!estadosValidos.includes(nuevoEstado)) {
      throw new Error(`Estado inválido. Estados válidos: ${estadosValidos.join(', ')}`);
    }
    
    const consulta = `
      UPDATE habitaciones 
      SET estado = $1, actualizado_en = CURRENT_TIMESTAMP
      WHERE id = $2 AND activa = true
      RETURNING id, numero, estado
    `;
    
    const resultado = await ejecutarConsulta(consulta, [nuevoEstado, id]);
    
    if (resultado.rows.length === 0) {
      throw new Error('Habitación no encontrada o inactiva');
    }
    
    Logger.info(`Estado de habitación cambiado: ${resultado.rows[0].numero} -> ${nuevoEstado}`, { id });
    
    return resultado.rows[0];
  }
  
  /**
   * Generar código QR para habitación
   */
  static async generarQR(id) {
    return await ejecutarTransaccion(async (client) => {
      // Obtener habitación
      const habitacion = await client.query(
        'SELECT id, numero, codigo_qr, tiene_qr FROM habitaciones WHERE id = $1 AND activa = true',
        [id]
      );
      
      if (habitacion.rows.length === 0) {
        throw new Error('Habitación no encontrada o inactiva');
      }
      
      const hab = habitacion.rows[0];
      
      // Si ya tiene QR, devolverlo
      if (hab.tiene_qr && hab.codigo_qr) {
        const qrData = await generarQRHabitacion(hab.numero);
        return {
          habitacion_id: hab.id,
          numero: hab.numero,
          codigo_qr: hab.codigo_qr,
          qr_base64: qrData.qrBase64,
          url_qr: qrData.url
        };
      }
      
      // Generar nuevo QR
      const qrData = await generarQRHabitacion(hab.numero);
      
      // Actualizar habitación con el código QR
      await client.query(
        'UPDATE habitaciones SET codigo_qr = $1, tiene_qr = true, actualizado_en = CURRENT_TIMESTAMP WHERE id = $2',
        [qrData.codigo, id]
      );
      
      Logger.info(`QR generado para habitación: ${hab.numero}`, { id, codigo: qrData.codigo });
      
      return {
        habitacion_id: id,
        numero: hab.numero,
        codigo_qr: qrData.codigo,
        qr_base64: qrData.qrBase64,
        url_qr: qrData.url
      };
    });
  }
  
  /**
   * Desactivar habitación
   */
  static async desactivar(id) {
    return await ejecutarTransaccion(async (client) => {
      // Verificar que no hay reservas activas
      const reservasActivas = await client.query(
        `SELECT COUNT(*) FROM reservas 
         WHERE habitacion_id = $1 AND estado_id IN (
           SELECT id FROM estados_reserva WHERE nombre IN ('confirmada', 'checkin')
         )`,
        [id]
      );
      
      if (parseInt(reservasActivas.rows[0].count) > 0) {
        throw new Error('No se puede desactivar una habitación con reservas activas');
      }
      
      const consulta = `
        UPDATE habitaciones 
        SET activa = false, estado = 'fuera_servicio', actualizado_en = CURRENT_TIMESTAMP
        WHERE id = $1
        RETURNING id, numero
      `;
      
      const resultado = await client.query(consulta, [id]);
      
      if (resultado.rows.length === 0) {
        throw new Error('Habitación no encontrada');
      }
      
      Logger.info(`Habitación desactivada: ${resultado.rows[0].numero}`, { id });
      return resultado.rows[0];
    });
  }
  
  /**
   * Activar habitación
   */
  static async activar(id) {
    const consulta = `
      UPDATE habitaciones 
      SET activa = true, estado = 'disponible', actualizado_en = CURRENT_TIMESTAMP
      WHERE id = $1
      RETURNING id, numero
    `;
    
    const resultado = await ejecutarConsulta(consulta, [id]);
    
    if (resultado.rows.length === 0) {
      throw new Error('Habitación no encontrada');
    }
    
    Logger.info(`Habitación activada: ${resultado.rows[0].numero}`, { id });
    return resultado.rows[0];
  }
  
  /**
   * Obtener ocupación actual usando la vista
   */
  static async obtenerOcupacion() {
    const consulta = `
      SELECT habitacion_id, habitacion, tipo, estado, reserva_id, 
             fecha_checkin, fecha_checkout, estado_reserva
      FROM vista_ocupacion
      ORDER BY habitacion
    `;
    
    const resultado = await ejecutarConsulta(consulta);
    return resultado.rows;
  }
}

module.exports = HabitacionesModelo;
