const express = require('express');
const RetroalimentacionControlador = require('../controladores/retroalimentacion.controlador');
const { verificarAuth } = require('../middlewares/auth');
const { soloAdministrador, recepcionOAdministrador } = require('../middlewares/roles');
const { validarResultados, sanitizarDatos, validarPaginacion } = require('../middlewares/validar');
const { 
  validarCrearRetroalimentacion, 
  validarResponderRetroalimentacion, 
  validarFiltrosRetroalimentacion,
  validarId,
  validarIdHabitacion
} = require('../esquemas/retroalimentacion.esquemas');
const { limitadorCreacion } = require('../middlewares/rateLimit');

const router = express.Router();

/**
 * @route GET /retroalimentacion
 * @desc Obtener toda la retroalimentación con filtros y paginación
 * @access Private (Solo administrador)
 */
router.get('/',
  verificarAuth,
  soloAdministrador,
  validarPaginacion,
  validarFiltrosRetroalimentacion,
  validarResultados,
  RetroalimentacionControlador.obtenerToda
);

/**
 * @route GET /retroalimentacion/estadisticas
 * @desc Obtener estadísticas de retroalimentación
 * @access Private (Solo administrador)
 */
router.get('/estadisticas',
  verificarAuth,
  soloAdministrador,
  RetroalimentacionControlador.obtenerEstadisticas
);

/**
 * @route GET /retroalimentacion/categorias
 * @desc Obtener categorías de retroalimentación
 * @access Private (Recepción o administrador)
 */
router.get('/categorias',
  verificarAuth,
  recepcionOAdministrador,
  RetroalimentacionControlador.obtenerCategorias
);

/**
 * @route GET /retroalimentacion/reciente
 * @desc Obtener retroalimentación reciente (para dashboard)
 * @access Private (Solo administrador)
 */
router.get('/reciente',
  verificarAuth,
  soloAdministrador,
  RetroalimentacionControlador.obtenerReciente
);

/**
 * @route GET /retroalimentacion/habitacion/:habitacion_id
 * @desc Obtener retroalimentación por habitación
 * @access Private (Recepción o administrador)
 */
router.get('/habitacion/:habitacion_id',
  verificarAuth,
  recepcionOAdministrador,
  validarIdHabitacion,
  validarResultados,
  RetroalimentacionControlador.obtenerPorHabitacion
);

/**
 * @route GET /retroalimentacion/:id
 * @desc Obtener retroalimentación por ID
 * @access Private (Solo administrador)
 */
router.get('/:id',
  verificarAuth,
  soloAdministrador,
  validarId,
  validarResultados,
  RetroalimentacionControlador.obtenerPorId
);

/**
 * @route POST /retroalimentacion
 * @desc Crear nueva retroalimentación (desde frontend QR - público)
 * @access Public
 */
router.post('/',
  limitadorCreacion,
  sanitizarDatos,
  validarCrearRetroalimentacion,
  validarResultados,
  RetroalimentacionControlador.crear
);

/**
 * @route PATCH /retroalimentacion/:id/responder
 * @desc Responder retroalimentación
 * @access Private (Solo administrador)
 */
router.patch('/:id/responder',
  verificarAuth,
  soloAdministrador,
  sanitizarDatos,
  validarResponderRetroalimentacion,
  validarResultados,
  RetroalimentacionControlador.responder
);

/**
 * @route DELETE /retroalimentacion/:id
 * @desc Eliminar retroalimentación
 * @access Private (Solo administrador)
 */
router.delete('/:id',
  verificarAuth,
  soloAdministrador,
  validarId,
  validarResultados,
  RetroalimentacionControlador.eliminar
);

module.exports = router;
