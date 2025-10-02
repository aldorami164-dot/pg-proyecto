const { body, param } = require('express-validator');

/**
 * Validaciones para crear huésped
 */
const validarCrearHuesped = [
  body('nombre')
    .notEmpty()
    .withMessage('El nombre es requerido')
    .isLength({ min: 2, max: 100 })
    .withMessage('El nombre debe tener entre 2 y 100 caracteres')
    .matches(/^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s]+$/)
    .withMessage('El nombre solo puede contener letras y espacios'),
  
  body('apellido')
    .notEmpty()
    .withMessage('El apellido es requerido')
    .isLength({ min: 2, max: 100 })
    .withMessage('El apellido debe tener entre 2 y 100 caracteres')
    .matches(/^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s]+$/)
    .withMessage('El apellido solo puede contener letras y espacios'),
  
  body('email')
    .optional()
    .isEmail()
    .withMessage('Debe ser un email válido')
    .normalizeEmail(),
  
  body('telefono')
    .optional()
    .isLength({ min: 7, max: 20 })
    .withMessage('El teléfono debe tener entre 7 y 20 caracteres')
    .matches(/^[\d\s\-\+\(\)]+$/)
    .withMessage('El teléfono solo puede contener números, espacios, guiones, paréntesis y el signo +'),
  
  body('documento_identidad')
    .optional()
    .isLength({ min: 5, max: 50 })
    .withMessage('El documento debe tener entre 5 y 50 caracteres')
    .matches(/^[a-zA-Z0-9\-]+$/)
    .withMessage('El documento solo puede contener letras, números y guiones'),
  
  body('tipo_documento')
    .optional()
    .isIn(['cedula', 'pasaporte', 'dni', 'rut', 'otro'])
    .withMessage('Tipo de documento inválido'),
  
  body('nacionalidad')
    .optional()
    .isLength({ min: 2, max: 50 })
    .withMessage('La nacionalidad debe tener entre 2 y 50 caracteres')
    .matches(/^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s]+$/)
    .withMessage('La nacionalidad solo puede contener letras y espacios'),
  
  body('fecha_nacimiento')
    .optional()
    .isISO8601()
    .withMessage('La fecha de nacimiento debe ser una fecha válida (YYYY-MM-DD)')
    .custom((value) => {
      if (value) {
        const fecha = new Date(value);
        const hoy = new Date();
        const edad = hoy.getFullYear() - fecha.getFullYear();
        if (edad > 120 || edad < 0) {
          throw new Error('La fecha de nacimiento no es válida');
        }
      }
      return true;
    }),
  
  body('direccion')
    .optional()
    .isLength({ max: 500 })
    .withMessage('La dirección no puede exceder 500 caracteres'),
  
  body('preferencias')
    .optional()
    .isLength({ max: 1000 })
    .withMessage('Las preferencias no pueden exceder 1000 caracteres'),
  
  body('notas')
    .optional()
    .isLength({ max: 1000 })
    .withMessage('Las notas no pueden exceder 1000 caracteres')
];

/**
 * Validaciones para actualizar huésped
 */
const validarActualizarHuesped = [
  param('id')
    .isInt({ min: 1 })
    .withMessage('El ID debe ser un número entero válido'),
  
  body('nombre')
    .optional()
    .isLength({ min: 2, max: 100 })
    .withMessage('El nombre debe tener entre 2 y 100 caracteres')
    .matches(/^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s]+$/)
    .withMessage('El nombre solo puede contener letras y espacios'),
  
  body('apellido')
    .optional()
    .isLength({ min: 2, max: 100 })
    .withMessage('El apellido debe tener entre 2 y 100 caracteres')
    .matches(/^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s]+$/)
    .withMessage('El apellido solo puede contener letras y espacios'),
  
  body('email')
    .optional()
    .isEmail()
    .withMessage('Debe ser un email válido')
    .normalizeEmail(),
  
  body('telefono')
    .optional()
    .isLength({ min: 7, max: 20 })
    .withMessage('El teléfono debe tener entre 7 y 20 caracteres')
    .matches(/^[\d\s\-\+\(\)]+$/)
    .withMessage('El teléfono solo puede contener números, espacios, guiones, paréntesis y el signo +'),
  
  body('documento_identidad')
    .optional()
    .isLength({ min: 5, max: 50 })
    .withMessage('El documento debe tener entre 5 y 50 caracteres')
    .matches(/^[a-zA-Z0-9\-]+$/)
    .withMessage('El documento solo puede contener letras, números y guiones'),
  
  body('tipo_documento')
    .optional()
    .isIn(['cedula', 'pasaporte', 'dni', 'rut', 'otro'])
    .withMessage('Tipo de documento inválido'),
  
  body('nacionalidad')
    .optional()
    .isLength({ min: 2, max: 50 })
    .withMessage('La nacionalidad debe tener entre 2 y 50 caracteres')
    .matches(/^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s]+$/)
    .withMessage('La nacionalidad solo puede contener letras y espacios'),
  
  body('fecha_nacimiento')
    .optional()
    .isISO8601()
    .withMessage('La fecha de nacimiento debe ser una fecha válida (YYYY-MM-DD)')
    .custom((value) => {
      if (value) {
        const fecha = new Date(value);
        const hoy = new Date();
        const edad = hoy.getFullYear() - fecha.getFullYear();
        if (edad > 120 || edad < 0) {
          throw new Error('La fecha de nacimiento no es válida');
        }
      }
      return true;
    }),
  
  body('direccion')
    .optional()
    .isLength({ max: 500 })
    .withMessage('La dirección no puede exceder 500 caracteres'),
  
  body('preferencias')
    .optional()
    .isLength({ max: 1000 })
    .withMessage('Las preferencias no pueden exceder 1000 caracteres'),
  
  body('notas')
    .optional()
    .isLength({ max: 1000 })
    .withMessage('Las notas no pueden exceder 1000 caracteres')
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
  validarCrearHuesped,
  validarActualizarHuesped,
  validarId
};
