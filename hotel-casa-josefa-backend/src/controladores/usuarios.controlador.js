const UsuariosModelo = require('../modelos/usuarios.modelo');
const Logger = require('../utilidades/logger');
const { crearError } = require('../middlewares/errores');

class UsuariosControlador {
  /**
   * Obtener todos los usuarios con paginación
   */
  static async obtenerTodos(req, res, next) {
    try {
      const { pagina, limite, offset } = req.paginacion;
      const { busqueda } = req.query;
      
      const resultado = await UsuariosModelo.obtenerTodos(offset, limite, busqueda);
      
      const totalPaginas = Math.ceil(resultado.total / limite);
      
      res.set('X-Total-Count', resultado.total);
      res.set('X-Page-Count', totalPaginas);
      
      res.json({
        usuarios: resultado.usuarios,
        paginacion: {
          pagina,
          limite,
          total: resultado.total,
          totalPaginas,
          hayMas: pagina < totalPaginas
        }
      });
      
    } catch (error) {
      Logger.error('Error obteniendo usuarios', error);
      next(error);
    }
  }
  
  /**
   * Obtener usuario por ID
   */
  static async obtenerPorId(req, res, next) {
    try {
      const { id } = req.params;
      
      const usuario = await UsuariosModelo.obtenerPorId(parseInt(id));
      
      if (!usuario) {
        return next(crearError('Usuario no encontrado', 404, 'USUARIO_NO_ENCONTRADO'));
      }
      
      res.json({ usuario });
      
    } catch (error) {
      Logger.error('Error obteniendo usuario por ID', error);
      next(error);
    }
  }
  
  /**
   * Crear nuevo usuario
   */
  static async crear(req, res, next) {
    try {
      const { username, email, password, nombre, apellido, rol_id } = req.body;
      
      const usuario = await UsuariosModelo.crear({
        username,
        email,
        password,
        nombre,
        apellido,
        rol_id: parseInt(rol_id)
      });
      
      Logger.info(`Usuario creado por ${req.usuario.username}`, { 
        usuarioCreado: usuario.username,
        creadorId: req.usuario.id 
      });
      
      res.status(201).json({
        mensaje: 'Usuario creado exitosamente',
        usuario
      });
      
    } catch (error) {
      Logger.error('Error creando usuario', error);
      next(error);
    }
  }
  
  /**
   * Actualizar usuario
   */
  static async actualizar(req, res, next) {
    try {
      const { id } = req.params;
      const { username, email, nombre, apellido, rol_id } = req.body;
      
      const datosActualizacion = {};
      
      if (username) datosActualizacion.username = username;
      if (email) datosActualizacion.email = email;
      if (nombre) datosActualizacion.nombre = nombre;
      if (apellido) datosActualizacion.apellido = apellido;
      if (rol_id) datosActualizacion.rol_id = parseInt(rol_id);
      
      const usuario = await UsuariosModelo.actualizar(parseInt(id), datosActualizacion);
      
      Logger.info(`Usuario actualizado por ${req.usuario.username}`, { 
        usuarioActualizado: usuario.username,
        actualizadorId: req.usuario.id,
        cambios: datosActualizacion
      });
      
      res.json({
        mensaje: 'Usuario actualizado exitosamente',
        usuario
      });
      
    } catch (error) {
      Logger.error('Error actualizando usuario', error);
      next(error);
    }
  }
  
  /**
   * Desactivar usuario
   */
  static async desactivar(req, res, next) {
    try {
      const { id } = req.params;
      const usuarioId = parseInt(id);
      
      // No permitir que un usuario se desactive a sí mismo
      if (usuarioId === req.usuario.id) {
        return next(crearError('No puedes desactivar tu propia cuenta', 400, 'AUTODESACTIVACION_NO_PERMITIDA'));
      }
      
      const usuario = await UsuariosModelo.desactivar(usuarioId);
      
      Logger.info(`Usuario desactivado por ${req.usuario.username}`, { 
        usuarioDesactivado: usuario.username,
        desactivadorId: req.usuario.id 
      });
      
      res.json({
        mensaje: 'Usuario desactivado exitosamente',
        usuario
      });
      
    } catch (error) {
      Logger.error('Error desactivando usuario', error);
      next(error);
    }
  }
  
  /**
   * Activar usuario
   */
  static async activar(req, res, next) {
    try {
      const { id } = req.params;
      
      const usuario = await UsuariosModelo.activar(parseInt(id));
      
      Logger.info(`Usuario activado por ${req.usuario.username}`, { 
        usuarioActivado: usuario.username,
        activadorId: req.usuario.id 
      });
      
      res.json({
        mensaje: 'Usuario activado exitosamente',
        usuario
      });
      
    } catch (error) {
      Logger.error('Error activando usuario', error);
      next(error);
    }
  }
}

module.exports = UsuariosControlador;
