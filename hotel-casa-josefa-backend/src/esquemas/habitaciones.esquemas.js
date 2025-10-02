const { body, param, query } = require('express-validator');

/**
 * Validaciones para crear habitación
 */
const validarCrearHabitacion = [
  body('numero')
    .notEmpty()
    .withMessage('El número de habitación es requerido')
    .isLength({ min: 1, max: 10 })
    .withMessage('El número debe tener entre 1 y 10 caracteres')
    .matches(/^[a-zA-Z0-9]+$/)
    .withMessage('El número solo puede contener letras y números'),
  
  body('tipo_habitacion_id')
    .isInt({ min: 1 })
    .withMessage('El tipo de habitación debe ser un número entero válido'),
  
  body('piso')
    .optional()
    .isInt({ min: 1, max: 50 })
    .withMessage('El piso debe ser un número entre 1 y 50'),
  
  body('estado')
    .optional()
    .isIn(['disponible', 'ocupada', 'mantenimiento', 'limpieza', 'fuera_servicio'])
    .withMessage('Estado inválido'),
  
  body('descripcion')
    .optional()
    .isLength({ max: 500 })
    .withMessage('La descripción no puede exceder 500 caracteres')
];

/**
 * Validaciones para actualizar habitación
 */
const validarActualizarHabitacion = [
  param('id')
    .isInt({ min: 1 })
    .withMessage('El ID debe ser un número entero válido'),
  
  body('numero')
    .optional()
    .isLength({ min: 1, max: 10 })
    .withMessage('El número debe tener entre 1 y 10 caracteres')
    .matches(/^[a-zA-Z0-9]+$/)
    .withMessage('El número solo puede contener letras y números'),
  
  body('tipo_habitacion_id')
    .optional()
    .isInt({ min: 1 })
    .withMessage('El tipo de habitación debe ser un número entero válido'),
  
  body('piso')
    .optional()
    .isInt({ min: 1, max: 50 })
    .withMessage('El piso debe ser un número entre 1 y 50'),
  
  body('descripcion')
    .optional()
    .isLength({ max: 500 })
    .withMessage('La descripción no puede exceder 500 caracteres')
];

/**
 * Validaciones para cambiar estado
 */
const validarCambiarEstado = [
  param('id')
    .isInt({ min: 1 })
    .withMessage('El ID debe ser un número entero válido'),
  
  body('estado')
    .notEmpty()
    .withMessage('El estado es requerido')
    .isIn(['disponible', 'ocupada', 'mantenimiento', 'limpieza', 'fuera_servicio'])
    .withMessage('Estado inválido. Estados válidos: disponible, ocupada, mantenimiento, limpieza, fuera_servicio')
];

/**
 * Validaciones para filtros de habitaciones
 */
const validarFiltrosHabitaciones = [
  query('estado')
    .optional()
    .custom((value) => {
      if (value === '' || value === null || value === undefined) return true;
      return ['disponible', 'ocupada', 'mantenimiento', 'limpieza', 'fuera_servicio'].includes(value);
    })
    .withMessage('Estado de filtro inválido'),
  
  query('tipo_habitacion_id')
    .optional()
    .custom((value) => {
      if (value === '' || value === null || value === undefined) return true;
      return Number.isInteger(Number(value)) && Number(value) >= 1;
    })
    .withMessage('El tipo de habitación debe ser un número entero válido'),
  
  query('piso')
    .optional()
    .custom((value) => {
      if (value === '' || value === null || value === undefined) return true;
      const num = Number(value);
      return Number.isInteger(num) && num >= 1 && num <= 50;
    })
    .withMessage('El piso debe ser un número entre 1 y 50'),
  
  query('activa')
    .optional()
    .custom((value) => {
      if (value === '' || value === null || value === undefined) return true;
      return value === 'true' || value === 'false';
    })
    .withMessage('El filtro activa debe ser true o false'),
  
  query('busqueda')
    .optional()
    .custom((value) => {
      if (value === '' || value === null || value === undefined) return true;
      return value.length <= 100;
    })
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
  validarCrearHabitacion,
  validarActualizarHabitacion,
  validarCambiarEstado,
  validarFiltrosHabitaciones,
  validarId
};
