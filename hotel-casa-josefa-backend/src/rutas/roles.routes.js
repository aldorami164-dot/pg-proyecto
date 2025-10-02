const express = require('express');
const RolesControlador = require('../controladores/roles.controlador');
const { verificarAuth } = require('../middlewares/auth');
const { recepcionOAdministrador, soloAdministrador } = require('../middlewares/roles');
const { validarResultados } = require('../middlewares/validar');
const { validarId } = require('../esquemas/usuarios.esquemas');

const router = express.Router();

/**
 * @route GET /roles
 * @desc Obtener todos los roles
 * @access Private (Recepción o administrador)
 */
router.get('/',
  verificarAuth,
  recepcionOAdministrador,
  RolesControlador.obtenerTodos
);

/**
 * @route GET /roles/:id
 * @desc Obtener rol por ID
 * @access Private (Recepción o administrador)
 */
router.get('/:id',
  verificarAuth,
  recepcionOAdministrador,
  validarId,
  validarResultados,
  RolesControlador.obtenerPorId
);

/**
 * @route GET /roles/estadisticas
 * @desc Obtener estadísticas de roles
 * @access Private (Solo administrador)
 */
router.get('/estadisticas',
  verificarAuth,
  soloAdministrador,
  RolesControlador.obtenerEstadisticas
);

module.exports = router;
