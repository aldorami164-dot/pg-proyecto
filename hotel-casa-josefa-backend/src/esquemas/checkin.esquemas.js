const { body, param, query } = require('express-validator');

/**
 * Validaciones para realizar check-in
 */
const validarRealizarCheckin = [
  param('id')
    .isInt({ min: 1 })
    .withMessage('El ID de la reserva debe ser un número entero válido'),
  
  body('notas_checkin')
    .optional()
    .isLength({ max: 1000 })
    .withMessage('Las notas de check-in no pueden exceder 1000 caracteres'),
  
  body('numero_personas_real')
    .optional()
    .isInt({ min: 1, max: 20 })
    .withMessage('El número real de personas debe ser entre 1 y 20')
];

/**
 * Validaciones para realizar check-out
 */
const validarRealizarCheckout = [
  param('id')
    .isInt({ min: 1 })
    .withMessage('El ID de la reserva debe ser un número entero válido'),
  
  body('notas_checkout')
    .optional()
    .isLength({ max: 1000 })
    .withMessage('Las notas de check-out no pueden exceder 1000 caracteres'),
  
  body('gastos_adicionales')
    .optional()
    .isFloat({ min: 0 })
    .withMessage('Los gastos adicionales deben ser un número positivo')
    .custom((value) => {
      if (value && value > 10000) {
        throw new Error('Los gastos adicionales no pueden exceder 10,000');
      }
      return true;
    })
];

/**
 * Validación para consultas por fecha
 */
const validarConsultaFecha = [
  query('fecha')
    .optional()
    .isISO8601()
    .withMessage('La fecha debe ser válida (YYYY-MM-DD)')
    .custom((value) => {
      if (value) {
        const fecha = new Date(value);
        const hoy = new Date();
        const diferenciaDias = Math.abs((fecha - hoy) / (1000 * 60 * 60 * 24));
        
        // Permitir consultas hasta 30 días en el pasado o futuro
        if (diferenciaDias > 30) {
          throw new Error('La fecha no puede ser mayor a 30 días en el pasado o futuro');
        }
      }
      return true;
    })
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
  validarRealizarCheckin,
  validarRealizarCheckout,
  validarConsultaFecha,
  validarId
};
