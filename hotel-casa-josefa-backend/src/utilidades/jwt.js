const jwt = require('jsonwebtoken');
const { configuracion } = require('../configuracion/env');

/**
 * Generar token JWT
 * @param {Object} payload - Datos del usuario
 * @returns {String} Token JWT
 */
const generarToken = (payload) => {
  return jwt.sign(payload, configuracion.jwt.secreto, {
    expiresIn: configuracion.jwt.expiracion
  });
};

/**
 * Verificar token JWT
 * @param {String} token - Token a verificar
 * @returns {Object} Payload decodificado
 */
const verificarToken = (token) => {
  try {
    return jwt.verify(token, configuracion.jwt.secreto);
  } catch (error) {
    throw new Error('Token inválido');
  }
};

/**
 * Decodificar token sin verificar
 * @param {String} token - Token a decodificar
 * @returns {Object} Payload decodificado
 */
const decodificarToken = (token) => {
  return jwt.decode(token);
};

module.exports = {
  generarToken,
  verificarToken,
  decodificarToken
};
