const ExperienciasTuristicasModelo = require('../modelos/experienciasTuristicas.modelo');
const Logger = require('../utilidades/logger');
const { crearError } = require('../middlewares/errores');

class ExperienciasTuristicasControlador {
  /**
   * Obtener todas las experiencias con filtros y paginación
   */
  static async obtenerTodas(req, res, next) {
    try {
      const { pagina, limite, offset } = req.paginacion;
      const { disponible, destacado, categoria, busqueda } = req.query;
      
      const filtros = {};
      if (disponible !== undefined) filtros.disponible = disponible === 'true';
      if (destacado !== undefined) filtros.destacado = destacado === 'true';
      if (categoria) filtros.categoria = categoria;
      if (busqueda) filtros.busqueda = busqueda;
      
      const resultado = await ExperienciasTuristicasModelo.obtenerTodas(offset, limite, filtros);
      
      const totalPaginas = Math.ceil(resultado.total / limite);
      
      res.set('X-Total-Count', resultado.total);
      res.set('X-Page-Count', totalPaginas);
      
      res.json({
        experiencias: resultado.experiencias,
        paginacion: {
          pagina,
          limite,
          total: resultado.total,
          totalPaginas,
          hayMas: pagina < totalPaginas
        },
        filtros_aplicados: filtros
      });
      
    } catch (error) {
      Logger.error('Error obteniendo experiencias turísticas', error);
      next(error);
    }
  }
  
  /**
   * Obtener experiencia por ID
   */
  static async obtenerPorId(req, res, next) {
    try {
      const { id } = req.params;
      
      const experiencia = await ExperienciasTuristicasModelo.obtenerPorId(parseInt(id));
      
      if (!experiencia) {
        return next(crearError('Experiencia turística no encontrada', 404, 'EXPERIENCIA_NO_ENCONTRADA'));
      }
      
      res.json({ experiencia });
      
    } catch (error) {
      Logger.error('Error obteniendo experiencia por ID', error);
      next(error);
    }
  }
  
  /**
   * Crear nueva experiencia turística
   */
  static async crear(req, res, next) {
    try {
      const { 
        titulo, descripcion, precio, duracion, categoria, 
        imagen_url, ubicacion, disponible, destacado 
      } = req.body;
      
      const experiencia = await ExperienciasTuristicasModelo.crear({
        titulo,
        descripcion,
        precio: precio ? parseFloat(precio) : null,
        duracion,
        categoria,
        imagen_url,
        ubicacion,
        disponible: disponible !== undefined ? disponible : true,
        destacado: destacado !== undefined ? destacado : false
      });
      
      Logger.info(`Experiencia turística creada por ${req.usuario.username}`, { 
        experiencia: experiencia.titulo,
        creadorId: req.usuario.id 
      });
      
      res.status(201).json({
        mensaje: 'Experiencia turística creada exitosamente',
        experiencia
      });
      
    } catch (error) {
      Logger.error('Error creando experiencia turística', error);
      next(error);
    }
  }
  
  /**
   * Actualizar experiencia turística
   */
  static async actualizar(req, res, next) {
    try {
      const { id } = req.params;
      const { 
        titulo, descripcion, precio, duracion, categoria, 
        imagen_url, ubicacion, disponible, destacado 
      } = req.body;
      
      const datosActualizacion = {};
      
      if (titulo) datosActualizacion.titulo = titulo;
      if (descripcion !== undefined) datosActualizacion.descripcion = descripcion;
      if (precio !== undefined) datosActualizacion.precio = precio ? parseFloat(precio) : null;
      if (duracion !== undefined) datosActualizacion.duracion = duracion;
      if (categoria !== undefined) datosActualizacion.categoria = categoria;
      if (imagen_url !== undefined) datosActualizacion.imagen_url = imagen_url;
      if (ubicacion !== undefined) datosActualizacion.ubicacion = ubicacion;
      if (disponible !== undefined) datosActualizacion.disponible = disponible;
      if (destacado !== undefined) datosActualizacion.destacado = destacado;
      
      const experiencia = await ExperienciasTuristicasModelo.actualizar(parseInt(id), datosActualizacion);
      
      Logger.info(`Experiencia turística actualizada por ${req.usuario.username}`, { 
        experiencia: experiencia.titulo,
        actualizadorId: req.usuario.id,
        cambios: datosActualizacion
      });
      
      res.json({
        mensaje: 'Experiencia turística actualizada exitosamente',
        experiencia
      });
      
    } catch (error) {
      Logger.error('Error actualizando experiencia turística', error);
      next(error);
    }
  }
  
  /**
   * Eliminar experiencia turística
   */
  static async eliminar(req, res, next) {
    try {
      const { id } = req.params;
      
      const experiencia = await ExperienciasTuristicasModelo.eliminar(parseInt(id));
      
      Logger.info(`Experiencia turística eliminada por ${req.usuario.username}`, { 
        experiencia: experiencia.titulo,
        eliminadorId: req.usuario.id 
      });
      
      res.json({
        mensaje: 'Experiencia turística eliminada exitosamente',
        experiencia
      });
      
    } catch (error) {
      Logger.error('Error eliminando experiencia turística', error);
      next(error);
    }
  }
  
  /**
   * Cambiar disponibilidad de experiencia
   */
  static async cambiarDisponibilidad(req, res, next) {
    try {
      const { id } = req.params;
      const { disponible } = req.body;
      
      const experiencia = await ExperienciasTuristicasModelo.cambiarDisponibilidad(parseInt(id), disponible);
      
      Logger.info(`Disponibilidad cambiada por ${req.usuario.username}`, { 
        experiencia: experiencia.titulo,
        disponible,
        usuarioId: req.usuario.id 
      });
      
      res.json({
        mensaje: 'Disponibilidad cambiada exitosamente',
        experiencia
      });
      
    } catch (error) {
      Logger.error('Error cambiando disponibilidad', error);
      next(error);
    }
  }
  
  /**
   * Cambiar estado destacado
   */
  static async cambiarDestacado(req, res, next) {
    try {
      const { id } = req.params;
      const { destacado } = req.body;
      
      const experiencia = await ExperienciasTuristicasModelo.cambiarDestacado(parseInt(id), destacado);
      
      Logger.info(`Estado destacado cambiado por ${req.usuario.username}`, { 
        experiencia: experiencia.titulo,
        destacado,
        usuarioId: req.usuario.id 
      });
      
      res.json({
        mensaje: 'Estado destacado cambiado exitosamente',
        experiencia
      });
      
    } catch (error) {
      Logger.error('Error cambiando estado destacado', error);
      next(error);
    }
  }
  
  /**
   * Obtener experiencias destacadas (para frontend QR)
   */
  static async obtenerDestacadas(req, res, next) {
    try {
      const { limite = 6 } = req.query;
      
      const experiencias = await ExperienciasTuristicasModelo.obtenerDestacadas(parseInt(limite));
      
      res.json({
        experiencias_destacadas: experiencias
      });
      
    } catch (error) {
      Logger.error('Error obteniendo experiencias destacadas', error);
      next(error);
    }
  }
  
  /**
   * Obtener categorías disponibles
   */
  static async obtenerCategorias(req, res, next) {
    try {
      const categorias = await ExperienciasTuristicasModelo.obtenerCategorias();
      
      res.json({
        categorias
      });
      
    } catch (error) {
      Logger.error('Error obteniendo categorías', error);
      next(error);
    }
  }
  
  /**
   * Obtener estadísticas de experiencias
   */
  static async obtenerEstadisticas(req, res, next) {
    try {
      const estadisticas = await ExperienciasTuristicasModelo.obtenerEstadisticas();
      
      res.json({
        estadisticas
      });
      
    } catch (error) {
      Logger.error('Error obteniendo estadísticas de experiencias', error);
      next(error);
    }
  }
}

module.exports = ExperienciasTuristicasControlador;
