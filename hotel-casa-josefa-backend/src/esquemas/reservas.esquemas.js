const { body, param, query } = require('express-validator');

/**
 * Validaciones para crear reserva
 */
const validarCrearReserva = [
  body('huesped_id')
    .isInt({ min: 1 })
    .withMessage('El ID del huésped debe ser un número entero válido'),
  
  body('habitacion_id')
    .isInt({ min: 1 })
    .withMessage('El ID de la habitación debe ser un número entero válido'),
  
  body('fecha_checkin')
    .isISO8601()
    .withMessage('La fecha de check-in debe ser una fecha válida (YYYY-MM-DD)')
    .custom((value) => {
      const fecha = new Date(value);
      const hoy = new Date();
      hoy.setHours(0, 0, 0, 0);
      if (fecha < hoy) {
        throw new Error('La fecha de check-in no puede ser anterior a hoy');
      }
      return true;
    }),
  
  body('fecha_checkout')
    .isISO8601()
    .withMessage('La fecha de check-out debe ser una fecha válida (YYYY-MM-DD)')
    .custom((value, { req }) => {
      const fechaCheckout = new Date(value);
      const fechaCheckin = new Date(req.body.fecha_checkin);
      if (fechaCheckout <= fechaCheckin) {
        throw new Error('La fecha de check-out debe ser posterior a la fecha de check-in');
      }
      
      // Máximo 30 días de estadía
      const diffTime = Math.abs(fechaCheckout - fechaCheckin);
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      if (diffDays > 30) {
        throw new Error('La estadía no puede exceder 30 días');
      }
      
      return true;
    }),
  
  body('numero_adultos')
    .isInt({ min: 1, max: 10 })
    .withMessage('El número de adultos debe ser entre 1 y 10'),
  
  body('numero_ninos')
    .optional()
    .isInt({ min: 0, max: 10 })
    .withMessage('El número de niños debe ser entre 0 y 10'),
  
  body('anticipo')
    .optional()
    .isFloat({ min: 0 })
    .withMessage('El anticipo debe ser un número positivo')
    .custom((value) => {
      if (value && value > 10000) {
        throw new Error('El anticipo no puede exceder 10,000');
      }
      return true;
    }),
  
  body('canal_reserva')
    .optional()
    .isIn(['booking', 'telefono', 'facebook', 'whatsapp', 'presencial', 'web', 'otro'])
    .withMessage('Canal de reserva inválido'),
  
  body('notas_especiales')
    .optional()
    .isLength({ max: 1000 })
    .withMessage('Las notas especiales no pueden exceder 1000 caracteres')
];

/**
 * Validaciones para actualizar reserva
 */
const validarActualizarReserva = [
  param('id')
    .isInt({ min: 1 })
    .withMessage('El ID debe ser un número entero válido'),
  
  body('huesped_id')
    .optional()
    .isInt({ min: 1 })
    .withMessage('El ID del huésped debe ser un número entero válido'),
  
  body('habitacion_id')
    .optional()
    .isInt({ min: 1 })
    .withMessage('El ID de la habitación debe ser un número entero válido'),
  
  body('fecha_checkin')
    .optional()
    .isISO8601()
    .withMessage('La fecha de check-in debe ser una fecha válida (YYYY-MM-DD)'),
  
  body('fecha_checkout')
    .optional()
    .isISO8601()
    .withMessage('La fecha de check-out debe ser una fecha válida (YYYY-MM-DD)')
    .custom((value, { req }) => {
      if (value && req.body.fecha_checkin) {
        const fechaCheckout = new Date(value);
        const fechaCheckin = new Date(req.body.fecha_checkin);
        if (fechaCheckout <= fechaCheckin) {
          throw new Error('La fecha de check-out debe ser posterior a la fecha de check-in');
        }
      }
      return true;
    }),
  
  body('numero_adultos')
    .optional()
    .isInt({ min: 1, max: 10 })
    .withMessage('El número de adultos debe ser entre 1 y 10'),
  
  body('numero_ninos')
    .optional()
    .isInt({ min: 0, max: 10 })
    .withMessage('El número de niños debe ser entre 0 y 10'),
  
  body('anticipo')
    .optional()
    .isFloat({ min: 0 })
    .withMessage('El anticipo debe ser un número positivo')
    .custom((value) => {
      if (value && value > 10000) {
        throw new Error('El anticipo no puede exceder 10,000');
      }
      return true;
    }),
  
  body('canal_reserva')
    .optional()
    .isIn(['booking', 'telefono', 'facebook', 'whatsapp', 'presencial', 'web', 'otro'])
    .withMessage('Canal de reserva inválido'),
  
  body('notas_especiales')
    .optional()
    .isLength({ max: 1000 })
    .withMessage('Las notas especiales no pueden exceder 1000 caracteres'),
  
  body('estado_id')
    .optional()
    .isInt({ min: 1 })
    .withMessage('El ID del estado debe ser un número entero válido')
];

/**
 * Validaciones para filtros de reservas
 */
const validarFiltrosReservas = [
  query('estado_id')
    .optional()
    .isInt({ min: 1 })
    .withMessage('El estado debe ser un número entero válido'),
  
  query('habitacion_id')
    .optional()
    .isInt({ min: 1 })
    .withMessage('El ID de habitación debe ser un número entero válido'),
  
  query('huesped_id')
    .optional()
    .isInt({ min: 1 })
    .withMessage('El ID de huésped debe ser un número entero válido'),
  
  query('fecha_desde')
    .optional()
    .isISO8601()
    .withMessage('La fecha desde debe ser una fecha válida (YYYY-MM-DD)'),
  
  query('fecha_hasta')
    .optional()
    .isISO8601()
    .withMessage('La fecha hasta debe ser una fecha válida (YYYY-MM-DD)'),
  
  query('canal_reserva')
    .optional()
    .isIn(['booking', 'telefono', 'facebook', 'whatsapp', 'presencial', 'web', 'otro'])
    .withMessage('Canal de reserva inválido'),
  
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
 * Validación para código de reserva
 */
const validarCodigoReserva = [
  param('codigo')
    .notEmpty()
    .withMessage('El código de reserva es requerido')
    .isLength({ min: 5, max: 20 })
    .withMessage('El código de reserva debe tener entre 5 y 20 caracteres')
];

module.exports = {
  validarCrearReserva,
  validarActualizarReserva,
  validarFiltrosReservas,
  validarId,
  validarCodigoReserva
};
