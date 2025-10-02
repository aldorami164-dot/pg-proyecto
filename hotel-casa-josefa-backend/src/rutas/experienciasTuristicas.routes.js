const express = require('express');
const ExperienciasTuristicasControlador = require('../controladores/experienciasTuristicas.controlador');
const { verificarAuth, verificarAuthOpcional } = require('../middlewares/auth');
const { soloAdministrador, recepcionOAdministrador } = require('../middlewares/roles');
const { validarResultados, sanitizarDatos, validarPaginacion } = require('../middlewares/validar');
const { 
  validarCrearExperiencia, 
  validarActualizarExperiencia, 
  validarCambiarDisponibilidad,
  validarCambiarDestacado,
  validarFiltrosExperiencias,
  validarId 
} = require('../esquemas/experienciasTuristicas.esquemas');
const { limitadorCreacion } = require('../middlewares/rateLimit');

const router = express.Router();

/**
 * @route GET /experiencias
 * @desc Obtener todas las experiencias con filtros y paginación
 * @access Private (Recepción o administrador)
 */
router.get('/',
  verificarAuth,
  recepcionOAdministrador,
  validarPaginacion,
  validarFiltrosExperiencias,
  validarResultados,
  ExperienciasTuristicasControlador.obtenerTodas
);

/**
 * @route GET /experiencias/destacadas
 * @desc Obtener experiencias destacadas (para frontend QR)
 * @access Public/Private (opcional)
 */
router.get('/destacadas',
  verificarAuthOpcional,
  ExperienciasTuristicasControlador.obtenerDestacadas
);

/**
 * @route GET /experiencias/categorias
 * @desc Obtener categorías disponibles
 * @access Private (Recepción o administrador)
 */
router.get('/categorias',
  verificarAuth,
  recepcionOAdministrador,
  ExperienciasTuristicasControlador.obtenerCategorias
);

/**
 * @route GET /experiencias/estadisticas
 * @desc Obtener estadísticas de experiencias
 * @access Private (Solo administrador)
 */
router.get('/estadisticas',
  verificarAuth,
  soloAdministrador,
  ExperienciasTuristicasControlador.obtenerEstadisticas
);

/**
 * @route GET /experiencias/:id
 * @desc Obtener experiencia por ID
 * @access Private (Recepción o administrador)
 */
router.get('/:id',
  verificarAuth,
  recepcionOAdministrador,
  validarId,
  validarResultados,
  ExperienciasTuristicasControlador.obtenerPorId
);

/**
 * @route POST /experiencias
 * @desc Crear nueva experiencia turística
 * @access Private (Solo administrador)
 */
router.post('/',
  verificarAuth,
  soloAdministrador,
  limitadorCreacion,
  sanitizarDatos,
  validarCrearExperiencia,
  validarResultados,
  ExperienciasTuristicasControlador.crear
);

/**
 * @route PUT /experiencias/:id
 * @desc Actualizar experiencia turística
 * @access Private (Solo administrador)
 */
router.put('/:id',
  verificarAuth,
  soloAdministrador,
  sanitizarDatos,
  validarActualizarExperiencia,
  validarResultados,
  ExperienciasTuristicasControlador.actualizar
);

/**
 * @route PATCH /experiencias/:id/disponibilidad
 * @desc Cambiar disponibilidad de experiencia
 * @access Private (Solo administrador)
 */
router.patch('/:id/disponibilidad',
  verificarAuth,
  soloAdministrador,
  sanitizarDatos,
  validarCambiarDisponibilidad,
  validarResultados,
  ExperienciasTuristicasControlador.cambiarDisponibilidad
);

/**
 * @route PATCH /experiencias/:id/destacado
 * @desc Cambiar estado destacado de experiencia
 * @access Private (Solo administrador)
 */
router.patch('/:id/destacado',
  verificarAuth,
  soloAdministrador,
  sanitizarDatos,
  validarCambiarDestacado,
  validarResultados,
  ExperienciasTuristicasControlador.cambiarDestacado
);

/**
 * @route DELETE /experiencias/:id
 * @desc Eliminar experiencia turística
 * @access Private (Solo administrador)
 */
router.delete('/:id',
  verificarAuth,
  soloAdministrador,
  validarId,
  validarResultados,
  ExperienciasTuristicasControlador.eliminar
);

module.exports = router;
