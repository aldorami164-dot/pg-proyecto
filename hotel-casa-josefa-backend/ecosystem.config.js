/**
 * Configuración PM2 para despliegue en producción
 * Hotel Casa Josefa Backend
 */

module.exports = {
  apps: [{
    name: 'hotel-casa-josefa-backend',
    script: 'src/servidor.js',
    instances: 'max',
    exec_mode: 'cluster',
    env: {
      NODE_ENV: 'development',
      PORT: 3001
    },
    env_production: {
      NODE_ENV: 'production',
      PORT: 3001
    },
    // Configuración de logs
    log_file: './logs/combined.log',
    out_file: './logs/out.log',
    error_file: './logs/error.log',
    log_date_format: 'YYYY-MM-DD HH:mm:ss Z',
    
    // Configuración de reinicio automático
    watch: false,
    ignore_watch: ['node_modules', 'logs', 'tests'],
    max_memory_restart: '1G',
    
    // Configuración de reinicio en caso de error
    restart_delay: 4000,
    max_restarts: 10,
    min_uptime: '10s',
    
    // Variables de entorno específicas
    env_vars: {
      NODE_OPTIONS: '--max-old-space-size=1024'
    }
  }],

  deploy: {
    production: {
      user: 'ubuntu',
      host: 'your-server.com',
      ref: 'origin/main',
      repo: 'git@github.com:your-repo/hotel-casa-josefa-backend.git',
      path: '/var/www/hotel-casa-josefa-backend',
      'pre-deploy-local': '',
      'post-deploy': 'npm install && pm2 reload ecosystem.config.js --env production',
      'pre-setup': ''
    }
  }
};
