const app = require('./app');
const { configuracion } = require('./configuracion/env');
const { probarConexion } = require('./configuracion/db');
const Logger = require('./utilidades/logger');

const puerto = configuracion.servidor.puerto;

// Función para iniciar el servidor
const iniciarServidor = async () => {
  try {
    // Probar conexión a la base de datos
    const conexionExitosa = await probarConexion();
    
    if (!conexionExitosa) {
      Logger.error('No se pudo conectar a la base de datos');
      process.exit(1);
    }
    
    // Iniciar servidor
    const servidor = app.listen(puerto, () => {
      Logger.info(`🚀 Servidor iniciado en puerto ${puerto}`);
      Logger.info(`🌍 Entorno: ${configuracion.servidor.entorno}`);
      Logger.info(`📊 Health check: http://localhost:${puerto}/health`);
      Logger.info(`📚 API Base: http://localhost:${puerto}/`);
    });
    
    // Manejo de cierre graceful
    const cerrarServidor = (signal) => {
      Logger.info(`Recibida señal ${signal}. Cerrando servidor...`);
      
      servidor.close(() => {
        Logger.info('Servidor cerrado exitosamente');
        process.exit(0);
      });
      
      // Forzar cierre después de 10 segundos
      setTimeout(() => {
        Logger.error('Forzando cierre del servidor');
        process.exit(1);
      }, 10000);
    };
    
    // Escuchar señales de cierre
    process.on('SIGTERM', () => cerrarServidor('SIGTERM'));
    process.on('SIGINT', () => cerrarServidor('SIGINT'));
    
    // Manejo de errores no capturados
    process.on('uncaughtException', (error) => {
      Logger.error('Excepción no capturada:', error);
      process.exit(1);
    });
    
    process.on('unhandledRejection', (reason, promise) => {
      Logger.error('Promesa rechazada no manejada:', { reason, promise });
      process.exit(1);
    });
    
  } catch (error) {
    Logger.error('Error iniciando servidor:', error);
    process.exit(1);
  }
};

// Iniciar servidor solo si este archivo es ejecutado directamente
if (require.main === module) {
  iniciarServidor();
}

module.exports = { iniciarServidor };
