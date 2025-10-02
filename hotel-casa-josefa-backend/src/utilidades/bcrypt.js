const bcrypt = require('bcryptjs');

/**
 * Encriptar contraseña
 * @param {String} password - Contraseña en texto plano
 * @returns {String} Contraseña encriptada
 */
const encriptarPassword = async (password) => {
  const saltRounds = 12;
  return await bcrypt.hash(password, saltRounds);
};

/**
 * Comparar contraseña
 * @param {String} password - Contraseña en texto plano
 * @param {String} hash - Hash almacenado
 * @returns {Boolean} True si coinciden
 */
const compararPassword = async (password, hash) => {
  return await bcrypt.compare(password, hash);
};

module.exports = {
  encriptarPassword,
  compararPassword
};
