const { body } = require('express-validator');

/**
 * Validaciones para login
 */
const validarLogin = [
  body('username')
    .notEmpty()
    .withMessage('El nombre de usuario o email es requerido')
    .isLength({ min: 3, max: 100 })
    .withMessage('El nombre de usuario o email debe tener entre 3 y 100 caracteres')
    .custom((value) => {
      // Permitir username (letras, números, guiones bajos) o email
      const isUsername = /^[a-zA-Z0-9_]+$/.test(value);
      const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
      
      if (!isUsername && !isEmail) {
        throw new Error('Debe ser un nombre de usuario válido (solo letras, números y _) o un email válido');
      }
      return true;
    }),
  
  body('password')
    .notEmpty()
    .withMessage('La contraseña es requerida')
    .isLength({ min: 6 })
    .withMessage('La contraseña debe tener al menos 6 caracteres')
];

/**
 * Validaciones para cambio de contraseña
 */
const validarCambioPassword = [
  body('passwordActual')
    .notEmpty()
    .withMessage('La contraseña actual es requerida'),
  
  body('passwordNueva')
    .isLength({ min: 6 })
    .withMessage('La nueva contraseña debe tener al menos 6 caracteres')
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
    .withMessage('La nueva contraseña debe contener al menos una minúscula, una mayúscula y un número'),
  
  body('confirmarPassword')
    .custom((value, { req }) => {
      if (value !== req.body.passwordNueva) {
        throw new Error('Las contraseñas no coinciden');
      }
      return true;
    })
];

module.exports = {
  validarLogin,
  validarCambioPassword
};
