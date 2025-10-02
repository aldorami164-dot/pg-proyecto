const { ejecutarConsulta, ejecutarTransaccion } = require('../configuracion/db');
const Logger = require('../utilidades/logger');

class HuespedesModelo {
  /**
   * Obtener todos los huéspedes con paginación y búsqueda
   */
  static async obtenerTodos(offset = 0, limite = 20, busqueda = '') {
    let consulta = `
      SELECT id, nombre, apellido, email, telefono, documento_identidad, 
             tipo_documento, nacionalidad, fecha_nacimiento, direccion, 
             preferencias, notas, creado_en, actualizado_en
      FROM huespedes
    `;
    
    const parametros = [];
    
    if (busqueda) {
      consulta += ` WHERE (nombre ILIKE $1 OR apellido ILIKE $1 OR email ILIKE $1 
                    OR documento_identidad ILIKE $1 OR telefono ILIKE $1)`;
      parametros.push(`%${busqueda}%`);
    }
    
    consulta += ` ORDER BY apellido, nombre LIMIT $${parametros.length + 1} OFFSET $${parametros.length + 2}`;
    parametros.push(limite, offset);
    
    const resultado = await ejecutarConsulta(consulta, parametros);
    
    // Contar total
    let consultaTotal = `SELECT COUNT(*) FROM huespedes`;
    const parametrosTotal = [];
    
    if (busqueda) {
      consultaTotal += ` WHERE (nombre ILIKE $1 OR apellido ILIKE $1 OR email ILIKE $1 
                         OR documento_identidad ILIKE $1 OR telefono ILIKE $1)`;
      parametrosTotal.push(`%${busqueda}%`);
    }
    
    const total = await ejecutarConsulta(consultaTotal, parametrosTotal);
    
    return {
      huespedes: resultado.rows,
      total: parseInt(total.rows[0].count)
    };
  }
  
  /**
   * Obtener huésped por ID
   */
  static async obtenerPorId(id) {
    const consulta = `
      SELECT id, nombre, apellido, email, telefono, documento_identidad, 
             tipo_documento, nacionalidad, fecha_nacimiento, direccion, 
             preferencias, notas, creado_en, actualizado_en
      FROM huespedes
      WHERE id = $1
    `;
    
    const resultado = await ejecutarConsulta(consulta, [id]);
    return resultado.rows[0] || null;
  }
  
  /**
   * Buscar huésped por documento
   */
  static async buscarPorDocumento(documento) {
    const consulta = `
      SELECT id, nombre, apellido, email, telefono, documento_identidad, 
             tipo_documento, nacionalidad, fecha_nacimiento, direccion, 
             preferencias, notas, creado_en, actualizado_en
      FROM huespedes
      WHERE documento_identidad = $1
    `;
    
    const resultado = await ejecutarConsulta(consulta, [documento]);
    return resultado.rows[0] || null;
  }
  
  /**
   * Buscar huésped por email
   */
  static async buscarPorEmail(email) {
    const consulta = `
      SELECT id, nombre, apellido, email, telefono, documento_identidad, 
             tipo_documento, nacionalidad, fecha_nacimiento, direccion, 
             preferencias, notas, creado_en, actualizado_en
      FROM huespedes
      WHERE email = $1
    `;
    
    const resultado = await ejecutarConsulta(consulta, [email]);
    return resultado.rows[0] || null;
  }
  
  /**
   * Crear nuevo huésped
   */
  static async crear(datosHuesped) {
    const { 
      nombre, apellido, email, telefono, documento_identidad, 
      tipo_documento, nacionalidad, fecha_nacimiento, direccion, 
      preferencias, notas 
    } = datosHuesped;
    
    const consulta = `
      INSERT INTO huespedes (
        nombre, apellido, email, telefono, documento_identidad, 
        tipo_documento, nacionalidad, fecha_nacimiento, direccion, 
        preferencias, notas
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
      RETURNING id, nombre, apellido, email, telefono, documento_identidad, 
                tipo_documento, nacionalidad, fecha_nacimiento, direccion, 
                preferencias, notas, creado_en
    `;
    
    const resultado = await ejecutarConsulta(consulta, [
      nombre, apellido, email, telefono, documento_identidad,
      tipo_documento, nacionalidad, fecha_nacimiento, direccion,
      preferencias, notas
    ]);
    
    Logger.info(`Huésped creado: ${nombre} ${apellido}`, { id: resultado.rows[0].id });
    
    return resultado.rows[0];
  }
  
  /**
   * Actualizar huésped
   */
  static async actualizar(id, datosHuesped) {
    const { 
      nombre, apellido, email, telefono, documento_identidad, 
      tipo_documento, nacionalidad, fecha_nacimiento, direccion, 
      preferencias, notas 
    } = datosHuesped;
    
    return await ejecutarTransaccion(async (client) => {
      // Verificar que el huésped existe
      const huesped = await client.query('SELECT id FROM huespedes WHERE id = $1', [id]);
      if (huesped.rows.length === 0) {
        throw new Error('Huésped no encontrado');
      }
      
      // Construir consulta dinámica
      const campos = [];
      const valores = [];
      let contador = 1;
      
      if (nombre) {
        campos.push(`nombre = $${contador++}`);
        valores.push(nombre);
      }
      if (apellido) {
        campos.push(`apellido = $${contador++}`);
        valores.push(apellido);
      }
      if (email !== undefined) {
        campos.push(`email = $${contador++}`);
        valores.push(email);
      }
      if (telefono !== undefined) {
        campos.push(`telefono = $${contador++}`);
        valores.push(telefono);
      }
      if (documento_identidad) {
        campos.push(`documento_identidad = $${contador++}`);
        valores.push(documento_identidad);
      }
      if (tipo_documento) {
        campos.push(`tipo_documento = $${contador++}`);
        valores.push(tipo_documento);
      }
      if (nacionalidad !== undefined) {
        campos.push(`nacionalidad = $${contador++}`);
        valores.push(nacionalidad);
      }
      if (fecha_nacimiento !== undefined) {
        campos.push(`fecha_nacimiento = $${contador++}`);
        valores.push(fecha_nacimiento);
      }
      if (direccion !== undefined) {
        campos.push(`direccion = $${contador++}`);
        valores.push(direccion);
      }
      if (preferencias !== undefined) {
        campos.push(`preferencias = $${contador++}`);
        valores.push(preferencias);
      }
      if (notas !== undefined) {
        campos.push(`notas = $${contador++}`);
        valores.push(notas);
      }
      
      if (campos.length === 0) {
        throw new Error('No hay campos para actualizar');
      }
      
      valores.push(id);
      
      const consulta = `
        UPDATE huespedes 
        SET ${campos.join(', ')}, actualizado_en = CURRENT_TIMESTAMP
        WHERE id = $${contador}
        RETURNING id, nombre, apellido, email, telefono, documento_identidad, 
                  tipo_documento, nacionalidad, fecha_nacimiento, direccion, 
                  preferencias, notas, creado_en, actualizado_en
      `;
      
      const resultado = await client.query(consulta, valores);
      
      Logger.info(`Huésped actualizado: ${id}`, datosHuesped);
      
      return resultado.rows[0];
    });
  }
  
  /**
   * Eliminar huésped (solo si no tiene reservas)
   */
  static async eliminar(id) {
    return await ejecutarTransaccion(async (client) => {
      // Verificar que no tiene reservas
      const reservas = await client.query(
        'SELECT COUNT(*) FROM reservas WHERE huesped_id = $1',
        [id]
      );
      
      if (parseInt(reservas.rows[0].count) > 0) {
        throw new Error('No se puede eliminar un huésped que tiene reservas registradas');
      }
      
      const consulta = `
        DELETE FROM huespedes 
        WHERE id = $1
        RETURNING id, nombre, apellido
      `;
      
      const resultado = await client.query(consulta, [id]);
      
      if (resultado.rows.length === 0) {
        throw new Error('Huésped no encontrado');
      }
      
      Logger.info(`Huésped eliminado: ${resultado.rows[0].nombre} ${resultado.rows[0].apellido}`, { id });
      return resultado.rows[0];
    });
  }
  
  /**
   * Obtener historial de reservas del huésped
   */
  static async obtenerHistorialReservas(id) {
    const consulta = `
      SELECT r.id, r.codigo_reserva, r.fecha_checkin, r.fecha_checkout, 
             r.fecha_reserva, r.numero_adultos, r.numero_ninos, r.precio_total,
             r.anticipo, r.canal_reserva, r.notas_especiales,
             r.fecha_checkin_real, r.fecha_checkout_real,
             h.numero as habitacion_numero, th.nombre as tipo_habitacion,
             er.nombre as estado_reserva, er.color as estado_color
      FROM reservas r
      JOIN habitaciones h ON r.habitacion_id = h.id
      JOIN tipos_habitacion th ON h.tipo_habitacion_id = th.id
      JOIN estados_reserva er ON r.estado_id = er.id
      WHERE r.huesped_id = $1
      ORDER BY r.fecha_reserva DESC
    `;
    
    const resultado = await ejecutarConsulta(consulta, [id]);
    return resultado.rows;
  }
  
  /**
   * Obtener estadísticas de huéspedes
   */
  static async obtenerEstadisticas() {
    const consulta = `
      SELECT 
        COUNT(*) as total_huespedes,
        COUNT(CASE WHEN email IS NOT NULL AND email != '' THEN 1 END) as con_email,
        COUNT(CASE WHEN telefono IS NOT NULL AND telefono != '' THEN 1 END) as con_telefono,
        COUNT(CASE WHEN documento_identidad IS NOT NULL AND documento_identidad != '' THEN 1 END) as con_documento,
        COUNT(DISTINCT nacionalidad) as nacionalidades_diferentes,
        COUNT(CASE WHEN DATE_PART('year', AGE(fecha_nacimiento)) < 18 THEN 1 END) as menores_edad,
        COUNT(CASE WHEN DATE_PART('year', AGE(fecha_nacimiento)) >= 65 THEN 1 END) as adultos_mayores
      FROM huespedes
    `;
    
    const resultado = await ejecutarConsulta(consulta);
    return resultado.rows[0];
  }
}

module.exports = HuespedesModelo;
