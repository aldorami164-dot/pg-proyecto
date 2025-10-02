const { body, param, query } = require('express-validator');

/**
 * Validaciones para crear experiencia turística
 */
const validarCrearExperiencia = [
  body('titulo')
    .notEmpty()
    .withMessage('El título es requerido')
    .isLength({ min: 5, max: 200 })
    .withMessage('El título debe tener entre 5 y 200 caracteres'),
  
  body('descripcion')
    .optional()
    .isLength({ max: 2000 })
    .withMessage('La descripción no puede exceder 2000 caracteres'),
  
  body('precio')
    .optional()
    .isFloat({ min: 0 })
    .withMessage('El precio debe ser un número positivo')
    .custom((value) => {
      if (value && value > 10000) {
        throw new Error('El precio no puede exceder 10,000');
      }
      return true;
    }),
  
  body('duracion')
    .optional()
    .isLength({ max: 50 })
    .withMessage('La duración no puede exceder 50 caracteres')
    .matches(/^[\d\s\w\-\,\.]+$/)
    .withMessage('La duración contiene caracteres inválidos'),
  
  body('categoria')
    .optional()
    .isLength({ max: 50 })
    .withMessage('La categoría no puede exceder 50 caracteres')
    .matches(/^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s\-]+$/)
    .withMessage('La categoría solo puede contener letras, espacios y guiones'),
  
  body('imagen_url')
    .optional()
    .isURL()
    .withMessage('La URL de la imagen debe ser válida')
    .isLength({ max: 500 })
    .withMessage('La URL de la imagen no puede exceder 500 caracteres'),
  
  body('ubicacion')
    .optional()
    .isLength({ max: 200 })
    .withMessage('La ubicación no puede exceder 200 caracteres'),
  
  body('disponible')
    .optional()
    .isBoolean()
    .withMessage('Disponible debe ser true o false'),
  
  body('destacado')
    .optional()
    .isBoolean()
    .withMessage('Destacado debe ser true o false')
];

/**
 * Validaciones para actualizar experiencia turística
 */
const validarActualizarExperiencia = [
  param('id')
    .isInt({ min: 1 })
    .withMessage('El ID debe ser un número entero válido'),
  
  body('titulo')
    .optional()
    .isLength({ min: 5, max: 200 })
    .withMessage('El título debe tener entre 5 y 200 caracteres'),
  
  body('descripcion')
    .optional()
    .isLength({ max: 2000 })
    .withMessage('La descripción no puede exceder 2000 caracteres'),
  
  body('precio')
    .optional()
    .isFloat({ min: 0 })
    .withMessage('El precio debe ser un número positivo')
    .custom((value) => {
      if (value && value > 10000) {
        throw new Error('El precio no puede exceder 10,000');
      }
      return true;
    }),
  
  body('duracion')
    .optional()
    .isLength({ max: 50 })
    .withMessage('La duración no puede exceder 50 caracteres')
    .matches(/^[\d\s\w\-\,\.]+$/)
    .withMessage('La duración contiene caracteres inválidos'),
  
  body('categoria')
    .optional()
    .isLength({ max: 50 })
    .withMessage('La categoría no puede exceder 50 caracteres')
    .matches(/^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s\-]+$/)
    .withMessage('La categoría solo puede contener letras, espacios y guiones'),
  
  body('imagen_url')
    .optional()
    .isURL()
    .withMessage('La URL de la imagen debe ser válida')
    .isLength({ max: 500 })
    .withMessage('La URL de la imagen no puede exceder 500 caracteres'),
  
  body('ubicacion')
    .optional()
    .isLength({ max: 200 })
    .withMessage('La ubicación no puede exceder 200 caracteres'),
  
  body('disponible')
    .optional()
    .isBoolean()
    .withMessage('Disponible debe ser true o false'),
  
  body('destacado')
    .optional()
    .isBoolean()
    .withMessage('Destacado debe ser true o false')
];

/**
 * Validaciones para cambiar disponibilidad
 */
const validarCambiarDisponibilidad = [
  param('id')
    .isInt({ min: 1 })
    .withMessage('El ID debe ser un número entero válido'),
  
  body('disponible')
    .notEmpty()
    .withMessage('El campo disponible es requerido')
    .isBoolean()
    .withMessage('Disponible debe ser true o false')
];

/**
 * Validaciones para cambiar estado destacado
 */
const validarCambiarDestacado = [
  param('id')
    .isInt({ min: 1 })
    .withMessage('El ID debe ser un número entero válido'),
  
  body('destacado')
    .notEmpty()
    .withMessage('El campo destacado es requerido')
    .isBoolean()
    .withMessage('Destacado debe ser true o false')
];

/**
 * Validaciones para filtros de experiencias
 */
const validarFiltrosExperiencias = [
  query('disponible')
    .optional()
    .isBoolean()
    .withMessage('El filtro disponible debe ser true o false'),
  
  query('destacado')
    .optional()
    .isBoolean()
    .withMessage('El filtro destacado debe ser true o false'),
  
  query('categoria')
    .optional()
    .isLength({ max: 50 })
    .withMessage('La categoría no puede exceder 50 caracteres'),
  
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

module.exports = {
  validarCrearExperiencia,
  validarActualizarExperiencia,
  validarCambiarDisponibilidad,
  validarCambiarDestacado,
  validarFiltrosExperiencias,
  validarId
};
