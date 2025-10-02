const { ejecutarConsulta } = require('../configuracion/db');

class RolesModelo {
  /**
   * Obtener todos los roles
   */
  static async obtenerTodos() {
    const consulta = `
      SELECT id, nombre, descripcion, creado_en
      FROM roles
      ORDER BY nombre
    `;
    
    const resultado = await ejecutarConsulta(consulta);
    return resultado.rows;
  }
  
  /**
   * Obtener rol por ID
   */
  static async obtenerPorId(id) {
    const consulta = `
      SELECT id, nombre, descripcion, creado_en
      FROM roles
      WHERE id = $1
    `;
    
    const resultado = await ejecutarConsulta(consulta, [id]);
    return resultado.rows[0] || null;
  }
  
  /**
   * Obtener rol por nombre
   */
  static async obtenerPorNombre(nombre) {
    const consulta = `
      SELECT id, nombre, descripcion, creado_en
      FROM roles
      WHERE nombre = $1
    `;
    
    const resultado = await ejecutarConsulta(consulta, [nombre]);
    return resultado.rows[0] || null;
  }
  
  /**
   * Obtener estadísticas de usuarios por rol
   */
  static async obtenerEstadisticas() {
    const consulta = `
      SELECT r.id, r.nombre, r.descripcion,
             COUNT(u.id) as total_usuarios,
             COUNT(CASE WHEN u.activo = true THEN 1 END) as usuarios_activos
      FROM roles r
      LEFT JOIN usuarios u ON r.id = u.rol_id
      GROUP BY r.id, r.nombre, r.descripcion
      ORDER BY r.nombre
    `;
    
    const resultado = await ejecutarConsulta(consulta);
    return resultado.rows;
  }
}

module.exports = RolesModelo;
