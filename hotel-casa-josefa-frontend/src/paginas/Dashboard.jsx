import { useState, useEffect } from 'react'
import { useAuth } from '../contextos/AuthContext'
import { useNavigate } from 'react-router-dom'
import { LogOut, User, Settings, BarChart3, Calendar, Users, Home, RefreshCw } from 'lucide-react'
import { checkinService } from '../servicios/checkinService'
import { habitacionesService } from '../servicios/habitacionesService'
import { huespedesService } from '../servicios/huespedesService'

const Dashboard = () => {
  const { usuario, logout } = useAuth()
  const navigate = useNavigate()
  const [datosDashboard, setDatosDashboard] = useState({
    ocupacion: { total: 0, ocupadas: 0, disponibles: 0 },
    checkins: 0,
    checkouts: 0,
    ingresos: 0,
    huespedesActivos: 0
  })
  const [cargando, setCargando] = useState(true)

  useEffect(() => {
    cargarDatosDashboard()
  }, [])

  const cargarDatosDashboard = async () => {
    try {
      setCargando(true)
      // Cargar datos en paralelo
      const [resumenDia, ocupacion, huespedesResp] = await Promise.all([
        checkinService.obtenerResumenDia(),
        habitacionesService.obtenerOcupacion(),
        huespedesService.obtenerTodas({ limite: 1 }) // solo para el total
      ])

      setDatosDashboard({
        ocupacion: {
          total: ocupacion.total_habitaciones || 0,
          ocupadas: ocupacion.habitaciones_ocupadas || 0,
          disponibles: ocupacion.habitaciones_disponibles || 0
        },
        checkins: resumenDia.checkins_pendientes || 0,
        checkouts: resumenDia.checkouts_pendientes || 0,
        ingresos: resumenDia.ingresos_dia || 0,
        huespedesActivos: huespedesResp.total || 0
      })
    } catch (error) {
      console.error('Error cargando datos del dashboard:', error)
    } finally {
      setCargando(false)
    }
  }

  const handleLogout = () => {
    logout()
    navigate('/')
  }

  const isAdmin = usuario?.rol === 'administrador'
  const isRecepcion = usuario?.rol === 'recepcion'

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div className="flex items-center">
              <Home className="h-8 w-8 text-primary-600 mr-3" />
              <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
            </div>
            <div className="flex items-center space-x-4">
              <div className="flex items-center text-sm text-gray-600">
                <User className="h-4 w-4 mr-2" />
                {usuario?.nombre} ({usuario?.rol})
              </div>
              <button
                onClick={handleLogout}
                className="flex items-center text-gray-600 hover:text-gray-900 transition-colors duration-200"
              >
                <LogOut className="h-4 w-4 mr-2" />
                Cerrar Sesión
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h2 className="text-3xl font-bold text-gray-900 mb-2">
            Bienvenido, {usuario?.nombre}
          </h2>
          <p className="text-gray-600">
            Panel de control del Hotel Casa Josefa
          </p>
        </div>

        {/* Cards de estadísticas */}
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-lg font-semibold text-gray-900">Resumen del Día</h3>
          <button
            onClick={cargarDatosDashboard}
            disabled={cargando}
            className="flex items-center text-sm text-gray-600 hover:text-gray-900 transition-colors duration-200"
          >
            <RefreshCw className={`h-4 w-4 mr-2 ${cargando ? 'animate-spin' : ''}`} />
            Actualizar
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="card">
            <div className="flex items-center">
              <div className="bg-blue-100 rounded-full p-3 mr-4">
                <Home className="h-6 w-6 text-blue-600" />
              </div>
              <div>
                <p className="text-sm font-medium text-gray-600">Ocupación</p>
                <p className="text-2xl font-bold text-gray-900">
                  {cargando ? '...' : `${datosDashboard.ocupacion.ocupadas}/${datosDashboard.ocupacion.total}`}
                </p>
                <p className="text-xs text-gray-500">
                  {cargando ? 'Cargando...' : `${datosDashboard.ocupacion.disponibles} disponibles`}
                </p>
              </div>
            </div>
          </div>

          <div className="card">
            <div className="flex items-center">
              <div className="bg-green-100 rounded-full p-3 mr-4">
                <Calendar className="h-6 w-6 text-green-600" />
              </div>
              <div>
                <p className="text-sm font-medium text-gray-600">Check-ins Pendientes</p>
                <p className="text-2xl font-bold text-gray-900">
                  {cargando ? '...' : datosDashboard.checkins}
                </p>
                <p className="text-xs text-gray-500">Por procesar</p>
              </div>
            </div>
          </div>

          <div className="card">
            <div className="flex items-center">
              <div className="bg-yellow-100 rounded-full p-3 mr-4">
                <Users className="h-6 w-6 text-yellow-600" />
              </div>
              <div>
                <p className="text-sm font-medium text-gray-600">Check-outs Pendientes</p>
                <p className="text-2xl font-bold text-gray-900">
                  {cargando ? '...' : datosDashboard.checkouts}
                </p>
                <p className="text-xs text-gray-500">Por procesar</p>
              </div>
            </div>
          </div>

          <div className="card">
            <div className="flex items-center">
              <div className="bg-purple-100 rounded-full p-3 mr-4">
                <BarChart3 className="h-6 w-6 text-purple-600" />
              </div>
              <div>
                <p className="text-sm font-medium text-gray-600">Ingresos Hoy</p>
                <p className="text-2xl font-bold text-gray-900">
                  {cargando ? '...' : `$${datosDashboard.ingresos.toLocaleString()}`}
                </p>
                <p className="text-xs text-gray-500">
                  {cargando ? 'Cargando...' : `${datosDashboard.huespedesActivos} huéspedes activos`}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Funcionalidades según rol */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Recepción */}
          {isRecepcion && (
            <div className="card">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Funciones de Recepción</h3>
              <div className="space-y-3">
                <button 
                  onClick={() => navigate('/checkin')}
                  className="w-full text-left p-3 bg-gray-50 hover:bg-gray-100 rounded-lg transition-colors duration-200"
                >
                  <div className="flex items-center">
                    <Calendar className="h-5 w-5 text-blue-600 mr-3" />
                    <span>Gestión de Check-in/Check-out</span>
                  </div>
                </button>
                <button 
                  onClick={() => navigate('/reservas')}
                  className="w-full text-left p-3 bg-gray-50 hover:bg-gray-100 rounded-lg transition-colors duration-200"
                >
                  <div className="flex items-center">
                    <Users className="h-5 w-5 text-green-600 mr-3" />
                    <span>Gestión de Reservas</span>
                  </div>
                </button>
                <button 
                  onClick={() => navigate('/solicitudes-servicios')}
                  className="w-full text-left p-3 bg-gray-50 hover:bg-gray-100 rounded-lg transition-colors duration-200"
                >
                  <div className="flex items-center">
                    <Settings className="h-5 w-5 text-purple-600 mr-3" />
                    <span>Solicitudes de Servicios</span>
                  </div>
                </button>
              </div>
            </div>
          )}

          {/* Administrador */}
          {isAdmin && (
            <div className="card">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Funciones de Administrador</h3>
              <div className="space-y-3">
                <button 
                  onClick={() => navigate('/reportes')}
                  className="w-full text-left p-3 bg-gray-50 hover:bg-gray-100 rounded-lg transition-colors duration-200"
                >
                  <div className="flex items-center">
                    <BarChart3 className="h-5 w-5 text-blue-600 mr-3" />
                    <span>Reportes y Estadísticas</span>
                  </div>
                </button>
                <button 
                  onClick={() => navigate('/configuracion')}
                  className="w-full text-left p-3 bg-gray-50 hover:bg-gray-100 rounded-lg transition-colors duration-200"
                >
                  <div className="flex items-center">
                    <Settings className="h-5 w-5 text-green-600 mr-3" />
                    <span>Configuración del Sistema</span>
                  </div>
                </button>
                <button 
                  onClick={() => navigate('/usuarios')}
                  className="w-full text-left p-3 bg-gray-50 hover:bg-gray-100 rounded-lg transition-colors duration-200"
                >
                  <div className="flex items-center">
                    <Users className="h-5 w-5 text-purple-600 mr-3" />
                    <span>Gestión de Usuarios</span>
                  </div>
                </button>
              </div>
            </div>
          )}

          {/* Funciones comunes */}
          <div className="card">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Funciones Comunes</h3>
            <div className="space-y-3">
              <button 
                onClick={() => navigate('/habitaciones')}
                className="w-full text-left p-3 bg-gray-50 hover:bg-gray-100 rounded-lg transition-colors duration-200"
              >
                <div className="flex items-center">
                  <Home className="h-5 w-5 text-blue-600 mr-3" />
                  <span>Gestión de Habitaciones</span>
                </div>
              </button>
              <button 
                onClick={() => navigate('/huespedes-admin')}
                className="w-full text-left p-3 bg-gray-50 hover:bg-gray-100 rounded-lg transition-colors duration-200"
              >
                <div className="flex items-center">
                  <Users className="h-5 w-5 text-green-600 mr-3" />
                  <span>Gestión de Huéspedes</span>
                </div>
              </button>
              <button 
                onClick={() => navigate('/reservas')}
                className="w-full text-left p-3 bg-gray-50 hover:bg-gray-100 rounded-lg transition-colors duration-200"
              >
                <div className="flex items-center">
                  <Calendar className="h-5 w-5 text-purple-600 mr-3" />
                  <span>Gestión de Reservas</span>
                </div>
              </button>
            </div>
          </div>
        </div>

        {/* Nota de desarrollo */}
        <div className="mt-8 bg-blue-50 border border-blue-200 rounded-xl p-6">
          <h3 className="text-lg font-semibold text-blue-800 mb-2">
            🚧 En Desarrollo
          </h3>
          <p className="text-blue-700">
            Este dashboard está en desarrollo. Las funcionalidades específicas se implementarán 
            en las siguientes fases del proyecto.
          </p>
        </div>
      </main>
    </div>
  )
}

export default Dashboard
