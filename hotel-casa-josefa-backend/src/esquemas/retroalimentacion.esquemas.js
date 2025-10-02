const { body, param, query } = require('express-validator');

/**
 * Validaciones para crear retroalimentación (desde frontend QR)
 */
const validarCrearRetroalimentacion = [
  body('reserva_id')
    .optional()
    .isInt({ min: 1 })
    .withMessage('El ID de la reserva debe ser un número entero válido'),
  
  body('habitacion_id')
    .optional()
    .isInt({ min: 1 })
    .withMessage('El ID de la habitación debe ser un número entero válido'),
  
  body('nombre')
    .optional()
    .isLength({ min: 2, max: 100 })
    .withMessage('El nombre debe tener entre 2 y 100 caracteres')
    .matches(/^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s]+$/)
    .withMessage('El nombre solo puede contener letras y espacios'),
  
  body('email')
    .optional()
    .isEmail()
    .withMessage('Debe ser un email válido')
    .normalizeEmail(),
  
  body('puntuacion')
    .isInt({ min: 1, max: 5 })
    .withMessage('La puntuación debe ser un número entre 1 y 5'),
  
  body('comentarios')
    .optional()
    .isLength({ max: 2000 })
    .withMessage('Los comentarios no pueden exceder 2000 caracteres'),
  
  body('categoria')
    .optional()
    .isIn(['general', 'habitacion', 'servicio', 'limpieza', 'personal', 'ubicacion', 'precio'])
    .withMessage('Categoría inválida')
];

/**
 * Validaciones para responder retroalimentación
 */
const validarResponderRetroalimentacion = [
  param('id')
    .isInt({ min: 1 })
    .withMessage('El ID debe ser un número entero válido'),
  
  body('respuesta')
    .notEmpty()
    .withMessage('La respuesta es requerida')
    .isLength({ min: 10, max: 1000 })
    .withMessage('La respuesta debe tener entre 10 y 1000 caracteres')
];

/**
 * Validaciones para filtros de retroalimentación
 */
const validarFiltrosRetroalimentacion = [
  query('puntuacion')
    .optional()
    .isInt({ min: 1, max: 5 })
    .withMessage('La puntuación debe ser un número entre 1 y 5'),
  
  query('categoria')
    .optional()
    .isIn(['general', 'habitacion', 'servicio', 'limpieza', 'personal', 'ubicacion', 'precio'])
    .withMessage('Categoría inválida'),
  
  query('respondido')
    .optional()
    .isBoolean()
    .withMessage('El filtro respondido debe ser true o false'),
  
  query('habitacion_id')
    .optional()
    .isInt({ min: 1 })
    .withMessage('El ID de habitación debe ser un número entero válido'),
  
  query('fecha_desde')
    .optional()
    .isISO8601()
    .withMessage('La fecha desde debe ser una fecha válida (YYYY-MM-DD)'),
  
  query('fecha_hasta')
    .optional()
    .isISO8601()
    .withMessage('La fecha hasta debe ser una fecha válida (YYYY-MM-DD)'),
  
  query('busqueda')
    .optional()
    .isLength({ max: 100 })
    .withMessage('La búsqueda no puede exceder 100 caracteres')
];

/**
 * Validación para parámetro ID
 */
const validarId = [
  param('id')
    .isInt({ min: 1 })
    .withMessage('El ID debe ser un número entero válido')
];

/**
 * Validación para parámetro ID de habitación
 */
const validarIdHabitacion = [
  param('habitacion_id')
    .isInt({ min: 1 })
    .withMessage('El ID de habitación debe ser un número entero válido')
];

module.exports = {
  validarCrearRetroalimentacion,
  validarResponderRetroalimentacion,
  validarFiltrosRetroalimentacion,
  validarId,
  validarIdHabitacion
};
