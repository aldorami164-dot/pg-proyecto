const express = require('express');
const TiposHabitacionControlador = require('../controladores/tiposHabitacion.controlador');
const { verificarAuth } = require('../middlewares/auth');
const { soloAdministrador, recepcionOAdministrador } = require('../middlewares/roles');
const { validarResultados, sanitizarDatos } = require('../middlewares/validar');
const { 
  validarCrearTipoHabitacion, 
  validarActualizarTipoHabitacion, 
  validarId 
} = require('../esquemas/tiposHabitacion.esquemas');
const { limitadorCreacion } = require('../middlewares/rateLimit');

const router = express.Router();

/**
 * @route GET /tipos-habitacion
 * @desc Obtener todos los tipos de habitación
 * @access Private (Recepción o administrador)
 */
router.get('/',
  verificarAuth,
  recepcionOAdministrador,
  TiposHabitacionControlador.obtenerTodos
);

/**
 * @route GET /tipos-habitacion/estadisticas
 * @desc Obtener estadísticas de tipos de habitación
 * @access Private (Solo administrador)
 */
router.get('/estadisticas',
  verificarAuth,
  soloAdministrador,
  TiposHabitacionControlador.obtenerEstadisticas
);

/**
 * @route GET /tipos-habitacion/:id
 * @desc Obtener tipo de habitación por ID
 * @access Private (Recepción o administrador)
 */
router.get('/:id',
  verificarAuth,
  recepcionOAdministrador,
  validarId,
  validarResultados,
  TiposHabitacionControlador.obtenerPorId
);

/**
 * @route POST /tipos-habitacion
 * @desc Crear nuevo tipo de habitación
 * @access Private (Solo administrador)
 */
router.post('/',
  verificarAuth,
  soloAdministrador,
  limitadorCreacion,
  sanitizarDatos,
  validarCrearTipoHabitacion,
  validarResultados,
  TiposHabitacionControlador.crear
);

/**
 * @route PUT /tipos-habitacion/:id
 * @desc Actualizar tipo de habitación
 * @access Private (Solo administrador)
 */
router.put('/:id',
  verificarAuth,
  soloAdministrador,
  sanitizarDatos,
  validarActualizarTipoHabitacion,
  validarResultados,
  TiposHabitacionControlador.actualizar
);

/**
 * @route PATCH /tipos-habitacion/:id/desactivar
 * @desc Desactivar tipo de habitación
 * @access Private (Solo administrador)
 */
router.patch('/:id/desactivar',
  verificarAuth,
  soloAdministrador,
  validarId,
  validarResultados,
  TiposHabitacionControlador.desactivar
);

/**
 * @route PATCH /tipos-habitacion/:id/activar
 * @desc Activar tipo de habitación
 * @access Private (Solo administrador)
 */
router.patch('/:id/activar',
  verificarAuth,
  soloAdministrador,
  validarId,
  validarResultados,
  TiposHabitacionControlador.activar
);

module.exports = router;
