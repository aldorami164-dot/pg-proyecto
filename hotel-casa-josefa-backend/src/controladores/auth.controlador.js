const UsuariosModelo = require('../modelos/usuarios.modelo');
const { compararPassword } = require('../utilidades/bcrypt');
const { generarToken } = require('../utilidades/jwt');
const Logger = require('../utilidades/logger');
const { crearError } = require('../middlewares/errores');

class AuthControlador {
  /**
   * Login de usuario
   */
  static async login(req, res, next) {
    try {
      const { username, password } = req.body;
      
      Logger.info(`Intento de login para: ${username}`, { ip: req.ip });
      
      // Buscar usuario
      const usuario = await UsuariosModelo.buscarPorCredenciales(username);
      
      if (!usuario) {
        Logger.warn(`Login fallido - usuario no encontrado: ${username}`, { ip: req.ip });
        return next(crearError('Credenciales inválidas', 401, 'CREDENCIALES_INVALIDAS'));
      }
      
      // Verificar contraseña
      const passwordValida = await compararPassword(password, usuario.password_hash);
      
      if (!passwordValida) {
        Logger.warn(`Login fallido - contraseña incorrecta: ${username}`, { ip: req.ip });
        return next(crearError('Credenciales inválidas', 401, 'CREDENCIALES_INVALIDAS'));
      }
      
      // Generar token
      const payload = {
        id: usuario.id,
        username: usuario.username,
        email: usuario.email,
        rol: usuario.rol
      };
      
      const token = generarToken(payload);
      
      Logger.info(`Login exitoso: ${username}`, { 
        id: usuario.id, 
        rol: usuario.rol,
        ip: req.ip 
      });
      
      // Respuesta exitosa
      res.json({
        mensaje: 'Login exitoso',
        token,
        usuario: {
          id: usuario.id,
          username: usuario.username,
          email: usuario.email,
          nombre: usuario.nombre,
          apellido: usuario.apellido,
          rol: usuario.rol,
          ultimo_acceso: usuario.ultimo_acceso
        }
      });
      
    } catch (error) {
      Logger.error('Error en login', error);
      next(error);
    }
  }
  
  /**
   * Obtener perfil del usuario autenticado
   */
  static async perfil(req, res, next) {
    try {
      const usuario = await UsuariosModelo.obtenerPorId(req.usuario.id);
      
      if (!usuario) {
        return next(crearError('Usuario no encontrado', 404, 'USUARIO_NO_ENCONTRADO'));
      }
      
      res.json({
        usuario: {
          id: usuario.id,
          username: usuario.username,
          email: usuario.email,
          nombre: usuario.nombre,
          apellido: usuario.apellido,
          rol: usuario.rol,
          activo: usuario.activo,
          ultimo_acceso: usuario.ultimo_acceso,
          creado_en: usuario.creado_en
        }
      });
      
    } catch (error) {
      Logger.error('Error obteniendo perfil', error);
      next(error);
    }
  }
  
  /**
   * Cambiar contraseña del usuario autenticado
   */
  static async cambiarPassword(req, res, next) {
    try {
      const { passwordActual, passwordNueva } = req.body;
      const usuarioId = req.usuario.id;
      
      // Obtener usuario actual
      const usuario = await UsuariosModelo.buscarPorCredenciales(req.usuario.username);
      
      if (!usuario) {
        return next(crearError('Usuario no encontrado', 404, 'USUARIO_NO_ENCONTRADO'));
      }
      
      // Verificar contraseña actual
      const passwordActualValida = await compararPassword(passwordActual, usuario.password_hash);
      
      if (!passwordActualValida) {
        Logger.warn(`Intento de cambio de contraseña con password actual incorrecta: ${usuario.username}`);
        return next(crearError('Contraseña actual incorrecta', 400, 'PASSWORD_ACTUAL_INCORRECTA'));
      }
      
      // Cambiar contraseña
      await UsuariosModelo.cambiarPassword(usuarioId, passwordNueva);
      
      Logger.info(`Contraseña cambiada exitosamente: ${usuario.username}`, { id: usuarioId });
      
      res.json({
        mensaje: 'Contraseña cambiada exitosamente'
      });
      
    } catch (error) {
      Logger.error('Error cambiando contraseña', error);
      next(error);
    }
  }
  
  /**
   * Verificar token (endpoint para validar sesión)
   */
  static async verificarToken(req, res) {
    // Si llegamos aquí, el token es válido (middleware de auth ya lo verificó)
    res.json({
      valido: true,
      usuario: {
        id: req.usuario.id,
        username: req.usuario.username,
        email: req.usuario.email,
        nombre: req.usuario.nombre,
        apellido: req.usuario.apellido,
        rol: req.usuario.rol
      }
    });
  }
  
  /**
   * Logout (invalidar token - lado cliente)
   */
  static async logout(req, res) {
    Logger.info(`Logout: ${req.usuario.username}`, { id: req.usuario.id });
    
    res.json({
      mensaje: 'Logout exitoso'
    });
  }
}

module.exports = AuthControlador;
