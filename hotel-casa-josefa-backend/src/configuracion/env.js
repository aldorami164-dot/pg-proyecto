require('dotenv').config();

const configuracion = {
  servidor: {
    puerto: process.env.PORT || 3001,
    entorno: process.env.NODE_ENV || 'development'
  },
  
  baseDatos: {
    host: process.env.DB_HOST,
    puerto: process.env.DB_PORT,
    nombre: process.env.DB_NAME,
    usuario: process.env.DB_USER,
    password: process.env.DB_PASSWORD
  },
  
  supabase: {
    url: process.env.SUPABASE_URL,
    anonKey: process.env.SUPABASE_ANON_KEY,
    serviceRoleKey: process.env.SUPABASE_SERVICE_ROLE_KEY
  },
  
  jwt: {
    secreto: process.env.JWT_SECRET,
    expiracion: '24h'
  },
  
  cors: {
    origen: process.env.FRONTEND_URL || 'http://localhost:5173'
  }
};

// Validar variables de entorno críticas
const validarConfiguracion = () => {
  const requeridas = [
    'DB_HOST', 'DB_PORT', 'DB_NAME', 'DB_USER', 'DB_PASSWORD',
    'SUPABASE_URL', 'SUPABASE_SERVICE_ROLE_KEY', 'JWT_SECRET'
  ];
  
  const faltantes = requeridas.filter(variable => !process.env[variable]);
  
  if (faltantes.length > 0) {
    console.error('❌ Variables de entorno faltantes:', faltantes.join(', '));
    process.exit(1);
  }
  
  console.log('✅ Configuración de variables de entorno validada');
};

module.exports = {
  configuracion,
  validarConfiguracion
};
