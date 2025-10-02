const { ejecutarConsulta, ejecutarTransaccion } = require('../configuracion/db');
const Logger = require('../utilidades/logger');

class ExperienciasTuristicasModelo {
  /**
   * Obtener todas las experiencias con paginación y filtros
   */
  static async obtenerTodas(offset = 0, limite = 20, filtros = {}) {
    let consulta = `
      SELECT id, titulo, descripcion, precio, duracion, categoria, 
             imagen_url, ubicacion, disponible, destacado, 
             creado_en, actualizado_en
      FROM experiencias_turisticas
    `;
    
    const condiciones = [];
    const parametros = [];
    let contador = 1;
    
    // Filtros
    if (filtros.disponible !== undefined) {
      condiciones.push(`disponible = $${contador++}`);
      parametros.push(filtros.disponible);
    }
    
    if (filtros.destacado !== undefined) {
      condiciones.push(`destacado = $${contador++}`);
      parametros.push(filtros.destacado);
    }
    
    if (filtros.categoria) {
      condiciones.push(`categoria = $${contador++}`);
      parametros.push(filtros.categoria);
    }
    
    if (filtros.busqueda) {
      condiciones.push(`(titulo ILIKE $${contador} OR descripcion ILIKE $${contador} OR ubicacion ILIKE $${contador})`);
      parametros.push(`%${filtros.busqueda}%`);
      contador++;
    }
    
    if (condiciones.length > 0) {
      consulta += ` WHERE ${condiciones.join(' AND ')}`;
    }
    
    // Ordenar: destacadas primero, luego por título
    consulta += ` ORDER BY destacado DESC, titulo ASC LIMIT $${contador} OFFSET $${contador + 1}`;
    parametros.push(limite, offset);
    
    const resultado = await ejecutarConsulta(consulta, parametros);
    
    // Contar total
    let consultaTotal = `SELECT COUNT(*) FROM experiencias_turisticas`;
    
    if (condiciones.length > 0) {
      consultaTotal += ` WHERE ${condiciones.join(' AND ')}`;
    }
    
    const total = await ejecutarConsulta(consultaTotal, parametros.slice(0, -2));
    
    return {
      experiencias: resultado.rows,
      total: parseInt(total.rows[0].count)
    };
  }
  
  /**
   * Obtener experiencia por ID
   */
  static async obtenerPorId(id) {
    const consulta = `
      SELECT id, titulo, descripcion, precio, duracion, categoria, 
             imagen_url, ubicacion, disponible, destacado, 
             creado_en, actualizado_en
      FROM experiencias_turisticas
      WHERE id = $1
    `;
    
    const resultado = await ejecutarConsulta(consulta, [id]);
    return resultado.rows[0] || null;
  }
  
  /**
   * Crear nueva experiencia turística
   */
  static async crear(datosExperiencia) {
    const { 
      titulo, descripcion, precio, duracion, categoria, 
      imagen_url, ubicacion, disponible = true, destacado = false 
    } = datosExperiencia;
    
    const consulta = `
      INSERT INTO experiencias_turisticas (
        titulo, descripcion, precio, duracion, categoria, 
        imagen_url, ubicacion, disponible, destacado
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
      RETURNING id, titulo, descripcion, precio, duracion, categoria, 
                imagen_url, ubicacion, disponible, destacado, creado_en
    `;
    
    const resultado = await ejecutarConsulta(consulta, [
      titulo, descripcion, precio, duracion, categoria,
      imagen_url, ubicacion, disponible, destacado
    ]);
    
    Logger.info(`Experiencia turística creada: ${titulo}`, { id: resultado.rows[0].id });
    
    return resultado.rows[0];
  }
  
  /**
   * Actualizar experiencia turística
   */
  static async actualizar(id, datosExperiencia) {
    const { 
      titulo, descripcion, precio, duracion, categoria, 
      imagen_url, ubicacion, disponible, destacado 
    } = datosExperiencia;
    
    return await ejecutarTransaccion(async (client) => {
      // Verificar que la experiencia existe
      const experiencia = await client.query('SELECT id FROM experiencias_turisticas WHERE id = $1', [id]);
      if (experiencia.rows.length === 0) {
        throw new Error('Experiencia turística no encontrada');
      }
      
      // Construir consulta dinámica
      const campos = [];
      const valores = [];
      let contador = 1;
      
      if (titulo) {
        campos.push(`titulo = $${contador++}`);
        valores.push(titulo);
      }
      if (descripcion !== undefined) {
        campos.push(`descripcion = $${contador++}`);
        valores.push(descripcion);
      }
      if (precio !== undefined) {
        campos.push(`precio = $${contador++}`);
        valores.push(precio);
      }
      if (duracion !== undefined) {
        campos.push(`duracion = $${contador++}`);
        valores.push(duracion);
      }
      if (categoria !== undefined) {
        campos.push(`categoria = $${contador++}`);
        valores.push(categoria);
      }
      if (imagen_url !== undefined) {
        campos.push(`imagen_url = $${contador++}`);
        valores.push(imagen_url);
      }
      if (ubicacion !== undefined) {
        campos.push(`ubicacion = $${contador++}`);
        valores.push(ubicacion);
      }
      if (disponible !== undefined) {
        campos.push(`disponible = $${contador++}`);
        valores.push(disponible);
      }
      if (destacado !== undefined) {
        campos.push(`destacado = $${contador++}`);
        valores.push(destacado);
      }
      
      if (campos.length === 0) {
        throw new Error('No hay campos para actualizar');
      }
      
      valores.push(id);
      
      const consulta = `
        UPDATE experiencias_turisticas 
        SET ${campos.join(', ')}, actualizado_en = CURRENT_TIMESTAMP
        WHERE id = $${contador}
        RETURNING id, titulo, descripcion, precio, duracion, categoria, 
                  imagen_url, ubicacion, disponible, destacado, 
                  creado_en, actualizado_en
      `;
      
      const resultado = await client.query(consulta, valores);
      
      Logger.info(`Experiencia turística actualizada: ${id}`, datosExperiencia);
      
      return resultado.rows[0];
    });
  }
  
  /**
   * Eliminar experiencia turística
   */
  static async eliminar(id) {
    return await ejecutarTransaccion(async (client) => {
      // Verificar que no hay solicitudes de información relacionadas
      const solicitudes = await client.query(
        'SELECT COUNT(*) FROM solicitudes_informacion_turistica WHERE experiencia_id = $1',
        [id]
      );
      
      if (parseInt(solicitudes.rows[0].count) > 0) {
        throw new Error('No se puede eliminar una experiencia que tiene solicitudes de información');
      }
      
      const consulta = `
        DELETE FROM experiencias_turisticas 
        WHERE id = $1
        RETURNING id, titulo
      `;
      
      const resultado = await client.query(consulta, [id]);
      
      if (resultado.rows.length === 0) {
        throw new Error('Experiencia turística no encontrada');
      }
      
      Logger.info(`Experiencia turística eliminada: ${resultado.rows[0].titulo}`, { id });
      return resultado.rows[0];
    });
  }
  
  /**
   * Cambiar disponibilidad de experiencia
   */
  static async cambiarDisponibilidad(id, disponible) {
    const consulta = `
      UPDATE experiencias_turisticas 
      SET disponible = $1, actualizado_en = CURRENT_TIMESTAMP
      WHERE id = $2
      RETURNING id, titulo, disponible
    `;
    
    const resultado = await ejecutarConsulta(consulta, [disponible, id]);
    
    if (resultado.rows.length === 0) {
      throw new Error('Experiencia turística no encontrada');
    }
    
    Logger.info(`Disponibilidad cambiada: ${resultado.rows[0].titulo} -> ${disponible}`, { id });
    
    return resultado.rows[0];
  }
  
  /**
   * Cambiar estado destacado
   */
  static async cambiarDestacado(id, destacado) {
    const consulta = `
      UPDATE experiencias_turisticas 
      SET destacado = $1, actualizado_en = CURRENT_TIMESTAMP
      WHERE id = $2
      RETURNING id, titulo, destacado
    `;
    
    const resultado = await ejecutarConsulta(consulta, [destacado, id]);
    
    if (resultado.rows.length === 0) {
      throw new Error('Experiencia turística no encontrada');
    }
    
    Logger.info(`Estado destacado cambiado: ${resultado.rows[0].titulo} -> ${destacado}`, { id });
    
    return resultado.rows[0];
  }
  
  /**
   * Obtener experiencias destacadas (para frontend QR)
   */
  static async obtenerDestacadas(limite = 6) {
    const consulta = `
      SELECT id, titulo, descripcion, precio, duracion, categoria, 
             imagen_url, ubicacion
      FROM experiencias_turisticas
      WHERE disponible = true AND destacado = true
      ORDER BY titulo
      LIMIT $1
    `;
    
    const resultado = await ejecutarConsulta(consulta, [limite]);
    return resultado.rows;
  }
  
  /**
   * Obtener categorías disponibles
   */
  static async obtenerCategorias() {
    const consulta = `
      SELECT DISTINCT categoria
      FROM experiencias_turisticas
      WHERE categoria IS NOT NULL AND categoria != ''
      ORDER BY categoria
    `;
    
    const resultado = await ejecutarConsulta(consulta);
    return resultado.rows.map(row => row.categoria);
  }
  
  /**
   * Obtener estadísticas de experiencias
   */
  static async obtenerEstadisticas() {
    const consulta = `
      SELECT 
        COUNT(*) as total_experiencias,
        COUNT(CASE WHEN disponible = true THEN 1 END) as disponibles,
        COUNT(CASE WHEN destacado = true THEN 1 END) as destacadas,
        COUNT(DISTINCT categoria) as categorias_diferentes,
        AVG(precio) as precio_promedio,
        MIN(precio) as precio_minimo,
        MAX(precio) as precio_maximo
      FROM experiencias_turisticas
    `;
    
    const resultado = await ejecutarConsulta(consulta);
    return resultado.rows[0];
  }
}

module.exports = ExperienciasTuristicasModelo;
