const express = require('express');
const ReservasControlador = require('../controladores/reservas.controlador');
const { verificarAuth } = require('../middlewares/auth');
const { soloAdministrador, recepcionOAdministrador } = require('../middlewares/roles');
const { validarResultados, sanitizarDatos, validarPaginacion } = require('../middlewares/validar');
const { 
  validarCrearReserva, 
  validarActualizarReserva, 
  validarFiltrosReservas,
  validarId,
  validarCodigoReserva
} = require('../esquemas/reservas.esquemas');
const { limitadorCreacion } = require('../middlewares/rateLimit');

const router = express.Router();

/**
 * @route GET /reservas
 * @desc Obtener todas las reservas con filtros y paginación
 * @access Private (Recepción o administrador)
 */
router.get('/',
  verificarAuth,
  recepcionOAdministrador,
  validarPaginacion,
  validarFiltrosReservas,
  validarResultados,
  ReservasControlador.obtenerTodas
);

/**
 * @route GET /reservas/estados
 * @desc Obtener estados de reserva disponibles
 * @access Private (Recepción o administrador)
 */
router.get('/estados',
  verificarAuth,
  recepcionOAdministrador,
  ReservasControlador.obtenerEstados
);

/**
 * @route GET /reservas/por-fecha
 * @desc Obtener reservas por fecha (para dashboard)
 * @access Private (Recepción o administrador)
 */
router.get('/por-fecha',
  verificarAuth,
  recepcionOAdministrador,
  ReservasControlador.obtenerPorFecha
);

/**
 * @route GET /reservas/:id
 * @desc Obtener reserva por ID
 * @access Private (Recepción o administrador)
 */
router.get('/:id',
  verificarAuth,
  recepcionOAdministrador,
  validarId,
  validarResultados,
  ReservasControlador.obtenerPorId
);

/**
 * @route GET /reservas/codigo/:codigo
 * @desc Obtener reserva por código
 * @access Private (Recepción o administrador)
 */
router.get('/codigo/:codigo',
  verificarAuth,
  recepcionOAdministrador,
  validarCodigoReserva,
  validarResultados,
  ReservasControlador.obtenerPorCodigo
);

/**
 * @route POST /reservas
 * @desc Crear nueva reserva
 * @access Private (Recepción o administrador)
 */
router.post('/',
  verificarAuth,
  recepcionOAdministrador,
  limitadorCreacion,
  sanitizarDatos,
  validarCrearReserva,
  validarResultados,
  ReservasControlador.crear
);

/**
 * @route PUT /reservas/:id
 * @desc Actualizar reserva
 * @access Private (Recepción o administrador)
 */
router.put('/:id',
  verificarAuth,
  recepcionOAdministrador,
  sanitizarDatos,
  validarActualizarReserva,
  validarResultados,
  ReservasControlador.actualizar
);

/**
 * @route PATCH /reservas/:id/cancelar
 * @desc Cancelar reserva
 * @access Private (Recepción o administrador)
 */
router.patch('/:id/cancelar',
  verificarAuth,
  recepcionOAdministrador,
  validarId,
  validarResultados,
  ReservasControlador.cancelar
);

module.exports = router;
