const express = require('express');
const HuespedesControlador = require('../controladores/huespedes.controlador');
const { verificarAuth } = require('../middlewares/auth');
const { soloAdministrador, recepcionOAdministrador } = require('../middlewares/roles');
const { validarResultados, sanitizarDatos, validarPaginacion } = require('../middlewares/validar');
const { 
  validarCrearHuesped, 
  validarActualizarHuesped, 
  validarId 
} = require('../esquemas/huespedes.esquemas');
const { limitadorCreacion } = require('../middlewares/rateLimit');

const router = express.Router();

/**
 * @route GET /huespedes
 * @desc Obtener todos los huéspedes con paginación y búsqueda
 * @access Private (Recepción o administrador)
 */
router.get('/',
  verificarAuth,
  recepcionOAdministrador,
  validarPaginacion,
  HuespedesControlador.obtenerTodos
);

/**
 * @route GET /huespedes/estadisticas
 * @desc Obtener estadísticas de huéspedes
 * @access Private (Solo administrador)
 */
router.get('/estadisticas',
  verificarAuth,
  soloAdministrador,
  HuespedesControlador.obtenerEstadisticas
);

/**
 * @route GET /huespedes/:id
 * @desc Obtener huésped por ID
 * @access Private (Recepción o administrador)
 */
router.get('/:id',
  verificarAuth,
  recepcionOAdministrador,
  validarId,
  validarResultados,
  HuespedesControlador.obtenerPorId
);

/**
 * @route GET /huespedes/:id/historial
 * @desc Obtener historial de reservas del huésped
 * @access Private (Recepción o administrador)
 */
router.get('/:id/historial',
  verificarAuth,
  recepcionOAdministrador,
  validarId,
  validarResultados,
  HuespedesControlador.obtenerHistorial
);

/**
 * @route GET /huespedes/documento/:documento
 * @desc Buscar huésped por documento
 * @access Private (Recepción o administrador)
 */
router.get('/documento/:documento',
  verificarAuth,
  recepcionOAdministrador,
  HuespedesControlador.buscarPorDocumento
);

/**
 * @route POST /huespedes
 * @desc Crear nuevo huésped
 * @access Private (Recepción o administrador)
 */
router.post('/',
  verificarAuth,
  recepcionOAdministrador,
  limitadorCreacion,
  sanitizarDatos,
  validarCrearHuesped,
  validarResultados,
  HuespedesControlador.crear
);

/**
 * @route PUT /huespedes/:id
 * @desc Actualizar huésped
 * @access Private (Recepción o administrador)
 */
router.put('/:id',
  verificarAuth,
  recepcionOAdministrador,
  sanitizarDatos,
  validarActualizarHuesped,
  validarResultados,
  HuespedesControlador.actualizar
);

/**
 * @route DELETE /huespedes/:id
 * @desc Eliminar huésped (solo si no tiene reservas)
 * @access Private (Solo administrador)
 */
router.delete('/:id',
  verificarAuth,
  soloAdministrador,
  validarId,
  validarResultados,
  HuespedesControlador.eliminar
);

module.exports = router;
