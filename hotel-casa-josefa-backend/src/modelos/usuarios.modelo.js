const { ejecutarConsulta, ejecutarTransaccion } = require('../configuracion/db');
const { encriptarPassword } = require('../utilidades/bcrypt');
const Logger = require('../utilidades/logger');

class UsuariosModelo {
  /**
   * Buscar usuario por username o email
   */
  static async buscarPorCredenciales(username) {
    const consulta = `
      SELECT u.id, u.username, u.email, u.password_hash, u.nombre, u.apellido, 
             u.activo, u.ultimo_acceso, r.nombre as rol, r.id as rol_id
      FROM usuarios u
      JOIN roles r ON u.rol_id = r.id
      WHERE (u.username = $1 OR u.email = $1) AND u.activo = true
    `;
    
    const resultado = await ejecutarConsulta(consulta, [username]);
    return resultado.rows[0] || null;
  }
  
  /**
   * Obtener todos los usuarios con paginación
   */
  static async obtenerTodos(offset = 0, limite = 10, busqueda = '') {
    let consulta = `
      SELECT u.id, u.username, u.email, u.nombre, u.apellido, u.activo, 
             u.ultimo_acceso, u.creado_en, r.nombre as rol
      FROM usuarios u
      JOIN roles r ON u.rol_id = r.id
    `;
    
    const parametros = [];
    
    if (busqueda) {
      consulta += ` WHERE (u.nombre ILIKE $1 OR u.apellido ILIKE $1 OR u.username ILIKE $1 OR u.email ILIKE $1)`;
      parametros.push(`%${busqueda}%`);
    }
    
    consulta += ` ORDER BY u.creado_en DESC LIMIT $${parametros.length + 1} OFFSET $${parametros.length + 2}`;
    parametros.push(limite, offset);
    
    const resultado = await ejecutarConsulta(consulta, parametros);
    
    // Contar total
    let consultaTotal = `SELECT COUNT(*) FROM usuarios u JOIN roles r ON u.rol_id = r.id`;
    const parametrosTotal = [];
    
    if (busqueda) {
      consultaTotal += ` WHERE (u.nombre ILIKE $1 OR u.apellido ILIKE $1 OR u.username ILIKE $1 OR u.email ILIKE $1)`;
      parametrosTotal.push(`%${busqueda}%`);
    }
    
    const total = await ejecutarConsulta(consultaTotal, parametrosTotal);
    
    return {
      usuarios: resultado.rows,
      total: parseInt(total.rows[0].count)
    };
  }
  
  /**
   * Obtener usuario por ID
   */
  static async obtenerPorId(id) {
    const consulta = `
      SELECT u.id, u.username, u.email, u.nombre, u.apellido, u.activo, 
             u.ultimo_acceso, u.creado_en, u.actualizado_en, r.nombre as rol, r.id as rol_id
      FROM usuarios u
      JOIN roles r ON u.rol_id = r.id
      WHERE u.id = $1
    `;
    
    const resultado = await ejecutarConsulta(consulta, [id]);
    return resultado.rows[0] || null;
  }
  
  /**
   * Crear nuevo usuario
   */
  static async crear(datosUsuario) {
    const { username, email, password, nombre, apellido, rol_id } = datosUsuario;
    
    return await ejecutarTransaccion(async (client) => {
      // Verificar que el rol existe
      const rolExiste = await client.query('SELECT id FROM roles WHERE id = $1', [rol_id]);
      if (rolExiste.rows.length === 0) {
        throw new Error('El rol especificado no existe');
      }
      
      // Encriptar contraseña
      const passwordHash = await encriptarPassword(password);
      
      // Insertar usuario
      const consulta = `
        INSERT INTO usuarios (username, email, password_hash, nombre, apellido, rol_id)
        VALUES ($1, $2, $3, $4, $5, $6)
        RETURNING id, username, email, nombre, apellido, activo, creado_en
      `;
      
      const resultado = await client.query(consulta, [
        username, email, passwordHash, nombre, apellido, rol_id
      ]);
      
      // Obtener datos completos del usuario creado
      const usuarioCompleto = await client.query(`
        SELECT u.id, u.username, u.email, u.nombre, u.apellido, u.activo, 
               u.creado_en, r.nombre as rol
        FROM usuarios u
        JOIN roles r ON u.rol_id = r.id
        WHERE u.id = $1
      `, [resultado.rows[0].id]);
      
      Logger.info(`Usuario creado: ${username}`, { id: resultado.rows[0].id });
      
      return usuarioCompleto.rows[0];
    });
  }
  
  /**
   * Actualizar usuario
   */
  static async actualizar(id, datosUsuario) {
    const { username, email, nombre, apellido, rol_id } = datosUsuario;
    
    return await ejecutarTransaccion(async (client) => {
      // Verificar que el usuario existe
      const usuarioExiste = await client.query('SELECT id FROM usuarios WHERE id = $1', [id]);
      if (usuarioExiste.rows.length === 0) {
        throw new Error('Usuario no encontrado');
      }
      
      // Si se especifica rol_id, verificar que existe
      if (rol_id) {
        const rolExiste = await client.query('SELECT id FROM roles WHERE id = $1', [rol_id]);
        if (rolExiste.rows.length === 0) {
          throw new Error('El rol especificado no existe');
        }
      }
      
      // Construir consulta dinámica
      const campos = [];
      const valores = [];
      let contador = 1;
      
      if (username) {
        campos.push(`username = $${contador++}`);
        valores.push(username);
      }
      if (email) {
        campos.push(`email = $${contador++}`);
        valores.push(email);
      }
      if (nombre) {
        campos.push(`nombre = $${contador++}`);
        valores.push(nombre);
      }
      if (apellido) {
        campos.push(`apellido = $${contador++}`);
        valores.push(apellido);
      }
      if (rol_id) {
        campos.push(`rol_id = $${contador++}`);
        valores.push(rol_id);
      }
      
      if (campos.length === 0) {
        throw new Error('No hay campos para actualizar');
      }
      
      valores.push(id);
      
      const consulta = `
        UPDATE usuarios 
        SET ${campos.join(', ')}, actualizado_en = CURRENT_TIMESTAMP
        WHERE id = $${contador}
        RETURNING id
      `;
      
      await client.query(consulta, valores);
      
      // Obtener datos actualizados
      const usuarioActualizado = await client.query(`
        SELECT u.id, u.username, u.email, u.nombre, u.apellido, u.activo, 
               u.ultimo_acceso, u.creado_en, u.actualizado_en, r.nombre as rol
        FROM usuarios u
        JOIN roles r ON u.rol_id = r.id
        WHERE u.id = $1
      `, [id]);
      
      Logger.info(`Usuario actualizado: ${id}`, datosUsuario);
      
      return usuarioActualizado.rows[0];
    });
  }
  
  /**
   * Cambiar contraseña
   */
  static async cambiarPassword(id, nuevaPassword) {
    const passwordHash = await encriptarPassword(nuevaPassword);
    
    const consulta = `
      UPDATE usuarios 
      SET password_hash = $1, actualizado_en = CURRENT_TIMESTAMP
      WHERE id = $2 AND activo = true
      RETURNING id
    `;
    
    const resultado = await ejecutarConsulta(consulta, [passwordHash, id]);
    
    if (resultado.rows.length === 0) {
      throw new Error('Usuario no encontrado o inactivo');
    }
    
    Logger.info(`Contraseña cambiada para usuario: ${id}`);
    return true;
  }
  
  /**
   * Desactivar usuario
   */
  static async desactivar(id) {
    const consulta = `
      UPDATE usuarios 
      SET activo = false, actualizado_en = CURRENT_TIMESTAMP
      WHERE id = $1
      RETURNING id, username
    `;
    
    const resultado = await ejecutarConsulta(consulta, [id]);
    
    if (resultado.rows.length === 0) {
      throw new Error('Usuario no encontrado');
    }
    
    Logger.info(`Usuario desactivado: ${resultado.rows[0].username}`, { id });
    return resultado.rows[0];
  }
  
  /**
   * Activar usuario
   */
  static async activar(id) {
    const consulta = `
      UPDATE usuarios 
      SET activo = true, actualizado_en = CURRENT_TIMESTAMP
      WHERE id = $1
      RETURNING id, username
    `;
    
    const resultado = await ejecutarConsulta(consulta, [id]);
    
    if (resultado.rows.length === 0) {
      throw new Error('Usuario no encontrado');
    }
    
    Logger.info(`Usuario activado: ${resultado.rows[0].username}`, { id });
    return resultado.rows[0];
  }
}

module.exports = UsuariosModelo;
