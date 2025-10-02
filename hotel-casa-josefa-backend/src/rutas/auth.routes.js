const express = require('express');
const AuthControlador = require('../controladores/auth.controlador');
const { verificarAuth } = require('../middlewares/auth');
const { validarResultados, sanitizarDatos } = require('../middlewares/validar');
const { validarLogin, validarCambioPassword } = require('../esquemas/auth.esquemas');
const { limitadorLogin } = require('../middlewares/rateLimit');

const router = express.Router();

/**
 * @route POST /auth/login
 * @desc Login de usuario
 * @access Public
 */
router.post('/login', 
  limitadorLogin,
  sanitizarDatos,
  validarLogin,
  validarResultados,
  AuthControlador.login
);

/**
 * @route GET /auth/perfil
 * @desc Obtener perfil del usuario autenticado
 * @access Private
 */
router.get('/perfil', 
  verificarAuth,
  AuthControlador.perfil
);

/**
 * @route PUT /auth/cambiar-password
 * @desc Cambiar contraseña del usuario autenticado
 * @access Private
 */
router.put('/cambiar-password',
  verificarAuth,
  sanitizarDatos,
  validarCambioPassword,
  validarResultados,
  AuthControlador.cambiarPassword
);

/**
 * @route GET /auth/verificar-token
 * @desc Verificar validez del token
 * @access Private
 */
router.get('/verificar-token',
  verificarAuth,
  AuthControlador.verificarToken
);

/**
 * @route POST /auth/logout
 * @desc Logout del usuario
 * @access Private
 */
router.post('/logout',
  verificarAuth,
  AuthControlador.logout
);

module.exports = router;
