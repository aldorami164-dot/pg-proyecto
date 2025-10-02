const express = require('express');
const HabitacionesControlador = require('../controladores/habitaciones.controlador');
const { verificarAuth } = require('../middlewares/auth');
const { soloAdministrador, recepcionOAdministrador } = require('../middlewares/roles');
const { validarResultados, sanitizarDatos, validarPaginacion } = require('../middlewares/validar');
const { 
  validarCrearHabitacion, 
  validarActualizarHabitacion, 
  validarCambiarEstado,
  validarFiltrosHabitaciones,
  validarId 
} = require('../esquemas/habitaciones.esquemas');
const { limitadorCreacion } = require('../middlewares/rateLimit');

const router = express.Router();

/**
 * @route GET /habitaciones
 * @desc Obtener todas las habitaciones con filtros y paginación
 * @access Private (Recepción o administrador)
 */
router.get('/',
  verificarAuth,
  recepcionOAdministrador,
  validarPaginacion,
  validarFiltrosHabitaciones,
  validarResultados,
  HabitacionesControlador.obtenerTodas
);

/**
 * @route GET /habitaciones/ocupacion
 * @desc Obtener ocupación actual de habitaciones
 * @access Private (Recepción o administrador)
 */
router.get('/ocupacion',
  verificarAuth,
  recepcionOAdministrador,
  HabitacionesControlador.obtenerOcupacion
);

/**
 * @route GET /habitaciones/:id
 * @desc Obtener habitación por ID
 * @access Private (Recepción o administrador)
 */
router.get('/:id',
  verificarAuth,
  recepcionOAdministrador,
  validarId,
  validarResultados,
  HabitacionesControlador.obtenerPorId
);

/**
 * @route POST /habitaciones
 * @desc Crear nueva habitación
 * @access Private (Solo administrador)
 */
router.post('/',
  verificarAuth,
  soloAdministrador,
  limitadorCreacion,
  sanitizarDatos,
  validarCrearHabitacion,
  validarResultados,
  HabitacionesControlador.crear
);

/**
 * @route PUT /habitaciones/:id
 * @desc Actualizar habitación
 * @access Private (Solo administrador)
 */
router.put('/:id',
  verificarAuth,
  soloAdministrador,
  sanitizarDatos,
  validarActualizarHabitacion,
  validarResultados,
  HabitacionesControlador.actualizar
);

/**
 * @route PATCH /habitaciones/:id/estado
 * @desc Cambiar estado de habitación
 * @access Private (Recepción o administrador)
 */
router.patch('/:id/estado',
  verificarAuth,
  recepcionOAdministrador,
  sanitizarDatos,
  validarCambiarEstado,
  validarResultados,
  HabitacionesControlador.cambiarEstado
);

/**
 * @route POST /habitaciones/:id/generar-qr
 * @desc Generar código QR para habitación
 * @access Private (Recepción o administrador)
 */
router.post('/:id/generar-qr',
  verificarAuth,
  recepcionOAdministrador,
  validarId,
  validarResultados,
  HabitacionesControlador.generarQR
);

/**
 * @route PATCH /habitaciones/:id/desactivar
 * @desc Desactivar habitación
 * @access Private (Solo administrador)
 */
router.patch('/:id/desactivar',
  verificarAuth,
  soloAdministrador,
  validarId,
  validarResultados,
  HabitacionesControlador.desactivar
);

/**
 * @route PATCH /habitaciones/:id/activar
 * @desc Activar habitación
 * @access Private (Solo administrador)
 */
router.patch('/:id/activar',
  verificarAuth,
  soloAdministrador,
  validarId,
  validarResultados,
  HabitacionesControlador.activar
);

module.exports = router;
