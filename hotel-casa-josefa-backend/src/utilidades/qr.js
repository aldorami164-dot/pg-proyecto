const QRCode = require('qrcode');
const { v4: uuidv4 } = require('uuid');

/**
 * Generar código QR único para habitación
 * @param {String} numeroHabitacion - Número de la habitación
 * @returns {Object} Código QR y URL
 */
const generarQRHabitacion = async (numeroHabitacion) => {
  try {
    // Generar código único
    const codigoUnico = `${numeroHabitacion}-${uuidv4()}`;
    
    // URL que apuntará al frontend QR (se configurará en producción)
    const urlQR = `${process.env.FRONTEND_QR_URL || 'http://localhost:5174'}/habitacion/${codigoUnico}`;
    
    // Generar QR en base64
    const qrBase64 = await QRCode.toDataURL(urlQR, {
      errorCorrectionLevel: 'M',
      type: 'image/png',
      quality: 0.92,
      margin: 1,
      color: {
        dark: '#000000',
        light: '#FFFFFF'
      },
      width: 256
    });
    
    return {
      codigo: codigoUnico,
      url: urlQR,
      qrBase64: qrBase64
    };
  } catch (error) {
    console.error('Error generando QR:', error);
    throw new Error('Error al generar código QR');
  }
};

/**
 * Generar QR como buffer PNG
 * @param {String} texto - Texto a codificar
 * @returns {Buffer} Buffer del PNG
 */
const generarQRBuffer = async (texto) => {
  try {
    return await QRCode.toBuffer(texto, {
      errorCorrectionLevel: 'M',
      type: 'png',
      quality: 0.92,
      margin: 1,
      color: {
        dark: '#000000',
        light: '#FFFFFF'
      },
      width: 256
    });
  } catch (error) {
    console.error('Error generando QR buffer:', error);
    throw new Error('Error al generar código QR');
  }
};

module.exports = {
  generarQRHabitacion,
  generarQRBuffer
};
