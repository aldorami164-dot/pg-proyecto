const express = require('express');
const UsuariosControlador = require('../controladores/usuarios.controlador');
const { verificarAuth } = require('../middlewares/auth');
const { soloAdministrador, propietarioOAdministrador } = require('../middlewares/roles');
const { validarResultados, sanitizarDatos, validarPaginacion } = require('../middlewares/validar');
const { validarCrearUsuario, validarActualizarUsuario, validarId } = require('../esquemas/usuarios.esquemas');
const { limitadorCreacion } = require('../middlewares/rateLimit');

const router = express.Router();

/**
 * @route GET /usuarios
 * @desc Obtener todos los usuarios con paginación
 * @access Private (Solo administrador)
 */
router.get('/',
  verificarAuth,
  soloAdministrador,
  validarPaginacion,
  UsuariosControlador.obtenerTodos
);

/**
 * @route GET /usuarios/:id
 * @desc Obtener usuario por ID
 * @access Private (Propietario o administrador)
 */
router.get('/:id',
  verificarAuth,
  validarId,
  validarResultados,
  propietarioOAdministrador,
  UsuariosControlador.obtenerPorId
);

/**
 * @route POST /usuarios
 * @desc Crear nuevo usuario
 * @access Private (Solo administrador)
 */
router.post('/',
  verificarAuth,
  soloAdministrador,
  limitadorCreacion,
  sanitizarDatos,
  validarCrearUsuario,
  validarResultados,
  UsuariosControlador.crear
);

/**
 * @route PUT /usuarios/:id
 * @desc Actualizar usuario
 * @access Private (Propietario o administrador)
 */
router.put('/:id',
  verificarAuth,
  sanitizarDatos,
  validarActualizarUsuario,
  validarResultados,
  propietarioOAdministrador,
  UsuariosControlador.actualizar
);

/**
 * @route PATCH /usuarios/:id/desactivar
 * @desc Desactivar usuario
 * @access Private (Solo administrador)
 */
router.patch('/:id/desactivar',
  verificarAuth,
  soloAdministrador,
  validarId,
  validarResultados,
  UsuariosControlador.desactivar
);

/**
 * @route PATCH /usuarios/:id/activar
 * @desc Activar usuario
 * @access Private (Solo administrador)
 */
router.patch('/:id/activar',
  verificarAuth,
  soloAdministrador,
  validarId,
  validarResultados,
  UsuariosControlador.activar
);

module.exports = router;
