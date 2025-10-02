const fs = require('fs');
const path = require('path');

// Crear directorio de logs si no existe
const logsDir = path.join(__dirname, '../../logs');
if (!fs.existsSync(logsDir)) {
  fs.mkdirSync(logsDir, { recursive: true });
}

/**
 * Logger simple para la aplicación
 */
class Logger {
  static log(nivel, mensaje, datos = null) {
    const timestamp = new Date().toISOString();
    const logEntry = {
      timestamp,
      nivel,
      mensaje,
      datos
    };
    
    // Log a consola
    console.log(`[${timestamp}] ${nivel.toUpperCase()}: ${mensaje}`, datos || '');
    
    // Log a archivo (solo en producción)
    if (process.env.NODE_ENV === 'production') {
      const logFile = path.join(logsDir, `app-${new Date().toISOString().split('T')[0]}.log`);
      fs.appendFileSync(logFile, JSON.stringify(logEntry) + '\n');
    }
  }
  
  static info(mensaje, datos = null) {
    this.log('info', mensaje, datos);
  }
  
  static error(mensaje, datos = null) {
    this.log('error', mensaje, datos);
  }
  
  static warn(mensaje, datos = null) {
    this.log('warn', mensaje, datos);
  }
  
  static debug(mensaje, datos = null) {
    if (process.env.NODE_ENV === 'development') {
      this.log('debug', mensaje, datos);
    }
  }
}

module.exports = Logger;
