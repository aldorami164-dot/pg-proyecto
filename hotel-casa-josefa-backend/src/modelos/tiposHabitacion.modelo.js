const { ejecutarConsulta, ejecutarTransaccion } = require('../configuracion/db');
const Logger = require('../utilidades/logger');

class TiposHabitacionModelo {
  /**
   * Obtener todos los tipos de habitación
   */
  static async obtenerTodos(soloActivos = false) {
    let consulta = `
      SELECT id, nombre, descripcion, capacidad_maxima, precio_base, 
             amenidades, activo, creado_en
      FROM tipos_habitacion
    `;
    
    if (soloActivos) {
      consulta += ' WHERE activo = true';
    }
    
    consulta += ' ORDER BY nombre';
    
    const resultado = await ejecutarConsulta(consulta);
    return resultado.rows;
  }
  
  /**
   * Obtener tipo de habitación por ID
   */
  static async obtenerPorId(id) {
    const consulta = `
      SELECT id, nombre, descripcion, capacidad_maxima, precio_base, 
             amenidades, activo, creado_en
      FROM tipos_habitacion
      WHERE id = $1
    `;
    
    const resultado = await ejecutarConsulta(consulta, [id]);
    return resultado.rows[0] || null;
  }
  
  /**
   * Crear nuevo tipo de habitación
   */
  static async crear(datosTipo) {
    const { nombre, descripcion, capacidad_maxima, precio_base, amenidades } = datosTipo;
    
    const consulta = `
      INSERT INTO tipos_habitacion (nombre, descripcion, capacidad_maxima, precio_base, amenidades)
      VALUES ($1, $2, $3, $4, $5)
      RETURNING id, nombre, descripcion, capacidad_maxima, precio_base, amenidades, activo, creado_en
    `;
    
    const resultado = await ejecutarConsulta(consulta, [
      nombre, descripcion, capacidad_maxima, precio_base, amenidades
    ]);
    
    Logger.info(`Tipo de habitación creado: ${nombre}`, { id: resultado.rows[0].id });
    
    return resultado.rows[0];
  }
  
  /**
   * Actualizar tipo de habitación
   */
  static async actualizar(id, datosTipo) {
    const { nombre, descripcion, capacidad_maxima, precio_base, amenidades } = datosTipo;
    
    return await ejecutarTransaccion(async (client) => {
      // Verificar que el tipo existe
      const tipoExiste = await client.query('SELECT id FROM tipos_habitacion WHERE id = $1', [id]);
      if (tipoExiste.rows.length === 0) {
        throw new Error('Tipo de habitación no encontrado');
      }
      
      // Construir consulta dinámica
      const campos = [];
      const valores = [];
      let contador = 1;
      
      if (nombre) {
        campos.push(`nombre = $${contador++}`);
        valores.push(nombre);
      }
      if (descripcion !== undefined) {
        campos.push(`descripcion = $${contador++}`);
        valores.push(descripcion);
      }
      if (capacidad_maxima) {
        campos.push(`capacidad_maxima = $${contador++}`);
        valores.push(capacidad_maxima);
      }
      if (precio_base) {
        campos.push(`precio_base = $${contador++}`);
        valores.push(precio_base);
      }
      if (amenidades !== undefined) {
        campos.push(`amenidades = $${contador++}`);
        valores.push(amenidades);
      }
      
      if (campos.length === 0) {
        throw new Error('No hay campos para actualizar');
      }
      
      valores.push(id);
      
      const consulta = `
        UPDATE tipos_habitacion 
        SET ${campos.join(', ')}
        WHERE id = $${contador}
        RETURNING id, nombre, descripcion, capacidad_maxima, precio_base, amenidades, activo, creado_en
      `;
      
      const resultado = await client.query(consulta, valores);
      
      Logger.info(`Tipo de habitación actualizado: ${id}`, datosTipo);
      
      return resultado.rows[0];
    });
  }
  
  /**
   * Desactivar tipo de habitación
   */
  static async desactivar(id) {
    return await ejecutarTransaccion(async (client) => {
      // Verificar que no hay habitaciones activas de este tipo
      const habitacionesActivas = await client.query(
        'SELECT COUNT(*) FROM habitaciones WHERE tipo_habitacion_id = $1 AND activa = true',
        [id]
      );
      
      if (parseInt(habitacionesActivas.rows[0].count) > 0) {
        throw new Error('No se puede desactivar un tipo de habitación que tiene habitaciones activas');
      }
      
      const consulta = `
        UPDATE tipos_habitacion 
        SET activo = false
        WHERE id = $1
        RETURNING id, nombre
      `;
      
      const resultado = await client.query(consulta, [id]);
      
      if (resultado.rows.length === 0) {
        throw new Error('Tipo de habitación no encontrado');
      }
      
      Logger.info(`Tipo de habitación desactivado: ${resultado.rows[0].nombre}`, { id });
      return resultado.rows[0];
    });
  }
  
  /**
   * Activar tipo de habitación
   */
  static async activar(id) {
    const consulta = `
      UPDATE tipos_habitacion 
      SET activo = true
      WHERE id = $1
      RETURNING id, nombre
    `;
    
    const resultado = await ejecutarConsulta(consulta, [id]);
    
    if (resultado.rows.length === 0) {
      throw new Error('Tipo de habitación no encontrado');
    }
    
    Logger.info(`Tipo de habitación activado: ${resultado.rows[0].nombre}`, { id });
    return resultado.rows[0];
  }
  
  /**
   * Obtener estadísticas de tipos de habitación
   */
  static async obtenerEstadisticas() {
    const consulta = `
      SELECT th.id, th.nombre, th.precio_base,
             COUNT(h.id) as total_habitaciones,
             COUNT(CASE WHEN h.activa = true THEN 1 END) as habitaciones_activas,
             COUNT(CASE WHEN h.estado = 'disponible' THEN 1 END) as habitaciones_disponibles,
             COUNT(CASE WHEN h.estado = 'ocupada' THEN 1 END) as habitaciones_ocupadas
      FROM tipos_habitacion th
      LEFT JOIN habitaciones h ON th.id = h.tipo_habitacion_id
      WHERE th.activo = true
      GROUP BY th.id, th.nombre, th.precio_base
      ORDER BY th.nombre
    `;
    
    const resultado = await ejecutarConsulta(consulta);
    return resultado.rows;
  }
}

module.exports = TiposHabitacionModelo;
