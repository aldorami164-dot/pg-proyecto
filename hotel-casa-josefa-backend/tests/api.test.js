/**
 * Pruebas básicas para los endpoints principales de la API
 * Hotel Casa Josefa Backend
 * 
 * Para ejecutar las pruebas:
 * 1. Asegúrate de que el servidor esté corriendo en puerto 3001
 * 2. Ejecuta: node tests/api.test.js
 */

const https = require('https');
const http = require('http');

// Configuración
const BASE_URL = 'http://localhost:3001';
let authToken = null;

// Utilidad para hacer peticiones HTTP
function makeRequest(method, path, data = null, headers = {}) {
  return new Promise((resolve, reject) => {
    const url = new URL(BASE_URL + path);
    
    const options = {
      hostname: url.hostname,
      port: url.port,
      path: url.pathname + url.search,
      method: method,
      headers: {
        'Content-Type': 'application/json',
        ...headers
      }
    };

    const req = http.request(options, (res) => {
      let body = '';
      
      res.on('data', (chunk) => {
        body += chunk;
      });
      
      res.on('end', () => {
        try {
          const jsonBody = body ? JSON.parse(body) : {};
          resolve({
            statusCode: res.statusCode,
            headers: res.headers,
            body: jsonBody
          });
        } catch (error) {
          resolve({
            statusCode: res.statusCode,
            headers: res.headers,
            body: body
          });
        }
      });
    });

    req.on('error', (error) => {
      reject(error);
    });

    if (data) {
      req.write(JSON.stringify(data));
    }

    req.end();
  });
}

// Función para mostrar resultados de pruebas
function logTest(testName, success, message = '') {
  const status = success ? '✅ PASS' : '❌ FAIL';
  console.log(`${status} ${testName}${message ? ' - ' + message : ''}`);
}

// Pruebas
async function runTests() {
  console.log('🚀 Iniciando pruebas de la API Hotel Casa Josefa\n');
  
  try {
    // 1. Prueba de health check
    console.log('📊 Pruebas de conectividad:');
    const healthResponse = await makeRequest('GET', '/health');
    logTest('Health Check', healthResponse.statusCode === 200, `Status: ${healthResponse.statusCode}`);
    
    // 2. Prueba de endpoint raíz
    const rootResponse = await makeRequest('GET', '/');
    logTest('Endpoint raíz', rootResponse.statusCode === 200, `Status: ${rootResponse.statusCode}`);
    
    console.log('\n🔐 Pruebas de autenticación:');
    
    // 3. Prueba de login con credenciales inválidas
    const invalidLoginResponse = await makeRequest('POST', '/auth/login', {
      username: 'invalid',
      password: 'invalid'
    });
    logTest('Login inválido', invalidLoginResponse.statusCode === 401, `Status: ${invalidLoginResponse.statusCode}`);
    
    // 4. Prueba de acceso sin token
    const noTokenResponse = await makeRequest('GET', '/usuarios');
    logTest('Acceso sin token', noTokenResponse.statusCode === 401, `Status: ${noTokenResponse.statusCode}`);
    
    // 5. Prueba de login válido (requiere usuario admin en BD)
    console.log('\n⚠️  Nota: Las siguientes pruebas requieren un usuario admin en la base de datos');
    console.log('   Username: admin, Password: admin123\n');
    
    const loginResponse = await makeRequest('POST', '/auth/login', {
      username: 'admin',
      password: 'admin123'
    });
    
    if (loginResponse.statusCode === 200 && loginResponse.body.token) {
      authToken = loginResponse.body.token;
      logTest('Login válido', true, 'Token obtenido');
      
      // 6. Pruebas con autenticación
      console.log('\n👥 Pruebas de endpoints autenticados:');
      
      const authHeaders = { 'Authorization': `Bearer ${authToken}` };
      
      // Prueba de usuarios
      const usuariosResponse = await makeRequest('GET', '/usuarios', null, authHeaders);
      logTest('Listar usuarios', usuariosResponse.statusCode === 200, `Status: ${usuariosResponse.statusCode}`);
      
      // Prueba de roles
      const rolesResponse = await makeRequest('GET', '/roles', null, authHeaders);
      logTest('Listar roles', rolesResponse.statusCode === 200, `Status: ${rolesResponse.statusCode}`);
      
      // Prueba de tipos de habitación
      const tiposResponse = await makeRequest('GET', '/tipos-habitacion', null, authHeaders);
      logTest('Listar tipos de habitación', tiposResponse.statusCode === 200, `Status: ${tiposResponse.statusCode}`);
      
      // Prueba de habitaciones
      const habitacionesResponse = await makeRequest('GET', '/habitaciones', null, authHeaders);
      logTest('Listar habitaciones', habitacionesResponse.statusCode === 200, `Status: ${habitacionesResponse.statusCode}`);
      
      // Prueba de huéspedes
      const huespedesResponse = await makeRequest('GET', '/huespedes', null, authHeaders);
      logTest('Listar huéspedes', huespedesResponse.statusCode === 200, `Status: ${huespedesResponse.statusCode}`);
      
      // Prueba de reservas
      const reservasResponse = await makeRequest('GET', '/reservas', null, authHeaders);
      logTest('Listar reservas', reservasResponse.statusCode === 200, `Status: ${reservasResponse.statusCode}`);
      
      // Prueba de experiencias
      const experienciasResponse = await makeRequest('GET', '/experiencias', null, authHeaders);
      logTest('Listar experiencias', experienciasResponse.statusCode === 200, `Status: ${experienciasResponse.statusCode}`);
      
      // Prueba de retroalimentación
      const retroalimentacionResponse = await makeRequest('GET', '/retroalimentacion', null, authHeaders);
      logTest('Listar retroalimentación', retroalimentacionResponse.statusCode === 200, `Status: ${retroalimentacionResponse.statusCode}`);
      
      // Prueba de check-in
      const checkinResponse = await makeRequest('GET', '/checkin/resumen-dia', null, authHeaders);
      logTest('Resumen del día', checkinResponse.statusCode === 200, `Status: ${checkinResponse.statusCode}`);
      
    } else {
      logTest('Login válido', false, 'No se pudo obtener token - verificar credenciales en BD');
      console.log('   Para crear usuario admin, ejecutar en la BD:');
      console.log('   INSERT INTO usuarios (username, password_hash, email, nombre, apellido, rol_id, activo)');
      console.log('   VALUES (\'admin\', \'$2b$10$hash...\', \'admin@hotel.com\', \'Admin\', \'Sistema\', 1, true);');
    }
    
    console.log('\n🌐 Pruebas de endpoints públicos:');
    
    // 7. Prueba de experiencias destacadas (público)
    const destacadasResponse = await makeRequest('GET', '/experiencias/destacadas');
    logTest('Experiencias destacadas (público)', 
      destacadasResponse.statusCode === 200, 
      `Status: ${destacadasResponse.statusCode}`);
    
    // 8. Prueba de crear retroalimentación (público)
    const feedbackResponse = await makeRequest('POST', '/retroalimentacion', {
      puntuacion: 5,
      comentarios: 'Prueba automática de la API',
      categoria: 'general',
      nombre: 'Test Usuario',
      email: 'test@example.com'
    });
    logTest('Crear retroalimentación (público)', 
      [200, 201].includes(feedbackResponse.statusCode), 
      `Status: ${feedbackResponse.statusCode}`);
    
    console.log('\n🔍 Pruebas de validación:');
    
    // 9. Prueba de validación de datos
    const invalidDataResponse = await makeRequest('POST', '/retroalimentacion', {
      puntuacion: 10, // Inválido: debe ser 1-5
      comentarios: '',
      categoria: 'invalid'
    });
    logTest('Validación de datos inválidos', 
      invalidDataResponse.statusCode === 400, 
      `Status: ${invalidDataResponse.statusCode}`);
    
    console.log('\n📈 Resumen de pruebas completado');
    
  } catch (error) {
    console.error('❌ Error ejecutando pruebas:', error.message);
  }
}

// Función principal
async function main() {
  console.log('Verificando que el servidor esté corriendo...\n');
  
  try {
    await makeRequest('GET', '/health');
    await runTests();
  } catch (error) {
    console.error('❌ Error: No se puede conectar al servidor en', BASE_URL);
    console.error('   Asegúrate de que el servidor esté corriendo con: npm run dev');
    process.exit(1);
  }
}

// Ejecutar pruebas
if (require.main === module) {
  main();
}

module.exports = { makeRequest, runTests };
