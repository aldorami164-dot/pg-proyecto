const HuespedesModelo = require('../modelos/huespedes.modelo');
const Logger = require('../utilidades/logger');
const { crearError } = require('../middlewares/errores');

class HuespedesControlador {
  /**
   * Obtener todos los huéspedes con paginación y búsqueda
   */
  static async obtenerTodos(req, res, next) {
    try {
      const { pagina, limite, offset } = req.paginacion;
      const { busqueda } = req.query;
      
      const resultado = await HuespedesModelo.obtenerTodos(offset, limite, busqueda);
      
      const totalPaginas = Math.ceil(resultado.total / limite);
      
      res.set('X-Total-Count', resultado.total);
      res.set('X-Page-Count', totalPaginas);
      
      res.json({
        huespedes: resultado.huespedes,
        paginacion: {
          pagina,
          limite,
          total: resultado.total,
          totalPaginas,
          hayMas: pagina < totalPaginas
        }
      });
      
    } catch (error) {
      Logger.error('Error obteniendo huéspedes', error);
      next(error);
    }
  }
  
  /**
   * Obtener huésped por ID
   */
  static async obtenerPorId(req, res, next) {
    try {
      const { id } = req.params;
      
      const huesped = await HuespedesModelo.obtenerPorId(parseInt(id));
      
      if (!huesped) {
        return next(crearError('Huésped no encontrado', 404, 'HUESPED_NO_ENCONTRADO'));
      }
      
      res.json({ huesped });
      
    } catch (error) {
      Logger.error('Error obteniendo huésped por ID', error);
      next(error);
    }
  }
  
  /**
   * Buscar huésped por documento
   */
  static async buscarPorDocumento(req, res, next) {
    try {
      const { documento } = req.params;
      
      const huesped = await HuespedesModelo.buscarPorDocumento(documento);
      
      if (!huesped) {
        return next(crearError('Huésped no encontrado', 404, 'HUESPED_NO_ENCONTRADO'));
      }
      
      res.json({ huesped });
      
    } catch (error) {
      Logger.error('Error buscando huésped por documento', error);
      next(error);
    }
  }
  
  /**
   * Crear nuevo huésped
   */
  static async crear(req, res, next) {
    try {
      const { 
        nombre, apellido, email, telefono, documento_identidad, 
        tipo_documento, nacionalidad, fecha_nacimiento, direccion, 
        preferencias, notas 
      } = req.body;
      
      // Verificar si ya existe un huésped con el mismo documento o email
      if (documento_identidad) {
        const huesped_existente = await HuespedesModelo.buscarPorDocumento(documento_identidad);
        if (huesped_existente) {
          return next(crearError('Ya existe un huésped con este documento', 409, 'DOCUMENTO_DUPLICADO'));
        }
      }
      
      if (email) {
        const huesped_existente = await HuespedesModelo.buscarPorEmail(email);
        if (huesped_existente) {
          return next(crearError('Ya existe un huésped con este email', 409, 'EMAIL_DUPLICADO'));
        }
      }
      
      const huesped = await HuespedesModelo.crear({
        nombre, apellido, email, telefono, documento_identidad,
        tipo_documento, nacionalidad, fecha_nacimiento, direccion,
        preferencias, notas
      });
      
      Logger.info(`Huésped creado por ${req.usuario.username}`, { 
        huesped: `${huesped.nombre} ${huesped.apellido}`,
        creadorId: req.usuario.id 
      });
      
      res.status(201).json({
        mensaje: 'Huésped creado exitosamente',
        huesped
      });
      
    } catch (error) {
      Logger.error('Error creando huésped', error);
      next(error);
    }
  }
  
  /**
   * Actualizar huésped
   */
  static async actualizar(req, res, next) {
    try {
      const { id } = req.params;
      const { 
        nombre, apellido, email, telefono, documento_identidad, 
        tipo_documento, nacionalidad, fecha_nacimiento, direccion, 
        preferencias, notas 
      } = req.body;
      
      // Verificar duplicados si se están actualizando
      if (documento_identidad) {
        const huesped_existente = await HuespedesModelo.buscarPorDocumento(documento_identidad);
        if (huesped_existente && huesped_existente.id !== parseInt(id)) {
          return next(crearError('Ya existe otro huésped con este documento', 409, 'DOCUMENTO_DUPLICADO'));
        }
      }
      
      if (email) {
        const huesped_existente = await HuespedesModelo.buscarPorEmail(email);
        if (huesped_existente && huesped_existente.id !== parseInt(id)) {
          return next(crearError('Ya existe otro huésped con este email', 409, 'EMAIL_DUPLICADO'));
        }
      }
      
      const datosActualizacion = {};
      
      if (nombre) datosActualizacion.nombre = nombre;
      if (apellido) datosActualizacion.apellido = apellido;
      if (email !== undefined) datosActualizacion.email = email;
      if (telefono !== undefined) datosActualizacion.telefono = telefono;
      if (documento_identidad !== undefined) datosActualizacion.documento_identidad = documento_identidad;
      if (tipo_documento !== undefined) datosActualizacion.tipo_documento = tipo_documento;
      if (nacionalidad !== undefined) datosActualizacion.nacionalidad = nacionalidad;
      if (fecha_nacimiento !== undefined) datosActualizacion.fecha_nacimiento = fecha_nacimiento;
      if (direccion !== undefined) datosActualizacion.direccion = direccion;
      if (preferencias !== undefined) datosActualizacion.preferencias = preferencias;
      if (notas !== undefined) datosActualizacion.notas = notas;
      
      const huesped = await HuespedesModelo.actualizar(parseInt(id), datosActualizacion);
      
      Logger.info(`Huésped actualizado por ${req.usuario.username}`, { 
        huesped: `${huesped.nombre} ${huesped.apellido}`,
        actualizadorId: req.usuario.id,
        cambios: datosActualizacion
      });
      
      res.json({
        mensaje: 'Huésped actualizado exitosamente',
        huesped
      });
      
    } catch (error) {
      Logger.error('Error actualizando huésped', error);
      next(error);
    }
  }
  
  /**
   * Eliminar huésped
   */
  static async eliminar(req, res, next) {
    try {
      const { id } = req.params;
      
      const huesped = await HuespedesModelo.eliminar(parseInt(id));
      
      Logger.info(`Huésped eliminado por ${req.usuario.username}`, { 
        huesped: `${huesped.nombre} ${huesped.apellido}`,
        eliminadorId: req.usuario.id 
      });
      
      res.json({
        mensaje: 'Huésped eliminado exitosamente',
        huesped
      });
      
    } catch (error) {
      Logger.error('Error eliminando huésped', error);
      next(error);
    }
  }
  
  /**
   * Obtener historial de reservas del huésped
   */
  static async obtenerHistorial(req, res, next) {
    try {
      const { id } = req.params;
      
      // Verificar que el huésped existe
      const huesped = await HuespedesModelo.obtenerPorId(parseInt(id));
      if (!huesped) {
        return next(crearError('Huésped no encontrado', 404, 'HUESPED_NO_ENCONTRADO'));
      }
      
      const historial = await HuespedesModelo.obtenerHistorialReservas(parseInt(id));
      
      res.json({
        huesped: {
          id: huesped.id,
          nombre: huesped.nombre,
          apellido: huesped.apellido,
          email: huesped.email
        },
        historial_reservas: historial
      });
      
    } catch (error) {
      Logger.error('Error obteniendo historial de huésped', error);
      next(error);
    }
  }
  
  /**
   * Obtener estadísticas de huéspedes
   */
  static async obtenerEstadisticas(req, res, next) {
    try {
      const estadisticas = await HuespedesModelo.obtenerEstadisticas();
      
      res.json({
        estadisticas
      });
      
    } catch (error) {
      Logger.error('Error obteniendo estadísticas de huéspedes', error);
      next(error);
    }
  }
}

module.exports = HuespedesControlador;
