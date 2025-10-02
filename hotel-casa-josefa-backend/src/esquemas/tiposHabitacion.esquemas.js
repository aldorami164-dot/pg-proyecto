const { body, param } = require('express-validator');

/**
 * Validaciones para crear tipo de habitación
 */
const validarCrearTipoHabitacion = [
  body('nombre')
    .notEmpty()
    .withMessage('El nombre es requerido')
    .isLength({ min: 2, max: 50 })
    .withMessage('El nombre debe tener entre 2 y 50 caracteres')
    .matches(/^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s]+$/)
    .withMessage('El nombre solo puede contener letras y espacios'),
  
  body('descripcion')
    .optional()
    .isLength({ max: 500 })
    .withMessage('La descripción no puede exceder 500 caracteres'),
  
  body('capacidad_maxima')
    .isInt({ min: 1, max: 10 })
    .withMessage('La capacidad máxima debe ser un número entre 1 y 10'),
  
  body('precio_base')
    .isFloat({ min: 0 })
    .withMessage('El precio base debe ser un número positivo')
    .custom((value) => {
      if (value > 10000) {
        throw new Error('El precio base no puede exceder 10,000');
      }
      return true;
    }),
  
  body('amenidades')
    .optional()
    .isLength({ max: 1000 })
    .withMessage('Las amenidades no pueden exceder 1000 caracteres')
];

/**
 * Validaciones para actualizar tipo de habitación
 */
const validarActualizarTipoHabitacion = [
  param('id')
    .isInt({ min: 1 })
    .withMessage('El ID debe ser un número entero válido'),
  
  body('nombre')
    .optional()
    .isLength({ min: 2, max: 50 })
    .withMessage('El nombre debe tener entre 2 y 50 caracteres')
    .matches(/^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s]+$/)
    .withMessage('El nombre solo puede contener letras y espacios'),
  
  body('descripcion')
    .optional()
    .isLength({ max: 500 })
    .withMessage('La descripción no puede exceder 500 caracteres'),
  
  body('capacidad_maxima')
    .optional()
    .isInt({ min: 1, max: 10 })
    .withMessage('La capacidad máxima debe ser un número entre 1 y 10'),
  
  body('precio_base')
    .optional()
    .isFloat({ min: 0 })
    .withMessage('El precio base debe ser un número positivo')
    .custom((value) => {
      if (value && value > 10000) {
        throw new Error('El precio base no puede exceder 10,000');
      }
      return true;
    }),
  
  body('amenidades')
    .optional()
    .isLength({ max: 1000 })
    .withMessage('Las amenidades no pueden exceder 1000 caracteres')
];

/**
 * Validación para parámetro ID
 */
const validarId = [
  param('id')
    .isInt({ min: 1 })
    .withMessage('El ID debe ser un número entero válido')
];

module.exports = {
  validarCrearTipoHabitacion,
  validarActualizarTipoHabitacion,
  validarId
};
