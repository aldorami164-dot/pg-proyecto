const express = require('express');
const CheckinControlador = require('../controladores/checkin.controlador');
const { verificarAuth } = require('../middlewares/auth');
const { recepcionOAdministrador } = require('../middlewares/roles');
const { validarResultados, sanitizarDatos } = require('../middlewares/validar');
const { 
  validarRealizarCheckin, 
  validarRealizarCheckout, 
  validarConsultaFecha,
  validarId 
} = require('../esquemas/checkin.esquemas');

const router = express.Router();

/**
 * @route GET /checkin/pendientes-checkin
 * @desc Obtener reservas pendientes de check-in
 * @access Private (Recepción o administrador)
 */
router.get('/pendientes-checkin',
  verificarAuth,
  recepcionOAdministrador,
  validarConsultaFecha,
  validarResultados,
  CheckinControlador.obtenerPendientesCheckin
);

/**
 * @route GET /checkin/pendientes-checkout
 * @desc Obtener reservas pendientes de check-out
 * @access Private (Recepción o administrador)
 */
router.get('/pendientes-checkout',
  verificarAuth,
  recepcionOAdministrador,
  validarConsultaFecha,
  validarResultados,
  CheckinControlador.obtenerPendientesCheckout
);

/**
 * @route GET /checkin/huespedes-activos
 * @desc Obtener huéspedes actualmente en el hotel
 * @access Private (Recepción o administrador)
 */
router.get('/huespedes-activos',
  verificarAuth,
  recepcionOAdministrador,
  CheckinControlador.obtenerHuespedesActivos
);

/**
 * @route GET /checkin/estadisticas
 * @desc Obtener estadísticas de check-in/check-out
 * @access Private (Recepción o administrador)
 */
router.get('/estadisticas',
  verificarAuth,
  recepcionOAdministrador,
  validarConsultaFecha,
  validarResultados,
  CheckinControlador.obtenerEstadisticas
);

/**
 * @route GET /checkin/resumen-dia
 * @desc Obtener resumen completo del día (dashboard)
 * @access Private (Recepción o administrador)
 */
router.get('/resumen-dia',
  verificarAuth,
  recepcionOAdministrador,
  validarConsultaFecha,
  validarResultados,
  CheckinControlador.obtenerResumenDia
);

/**
 * @route POST /checkin/:id/checkin
 * @desc Realizar check-in de una reserva
 * @access Private (Recepción o administrador)
 */
router.post('/:id/checkin',
  verificarAuth,
  recepcionOAdministrador,
  sanitizarDatos,
  validarRealizarCheckin,
  validarResultados,
  CheckinControlador.realizarCheckin
);

/**
 * @route POST /checkin/:id/checkout
 * @desc Realizar check-out de una reserva
 * @access Private (Recepción o administrador)
 */
router.post('/:id/checkout',
  verificarAuth,
  recepcionOAdministrador,
  sanitizarDatos,
  validarRealizarCheckout,
  validarResultados,
  CheckinControlador.realizarCheckout
);

module.exports = router;
