import { useNavigate } from 'react-router-dom'
import { Building2, Users, Hotel, MapPin } from 'lucide-react'

const Home = () => {
  const navigate = useNavigate()

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 to-primary-100">
      {/* Header */}
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div className="flex items-center">
              <Hotel className="h-8 w-8 text-primary-600 mr-3" />
              <h1 className="text-2xl font-bold text-gray-900">Hotel Casa Josefa</h1>
            </div>
            <div className="text-sm text-gray-500">
              Sistema de Gestión Hotelera
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="text-center mb-12">
          <h2 className="text-4xl font-bold text-gray-900 mb-4">
            Bienvenido al Hotel Casa Josefa
          </h2>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Selecciona el módulo que necesitas para acceder a las funcionalidades del sistema
          </p>
        </div>

        {/* Opciones principales */}
        <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
          {/* Módulo Administrativo */}
          <div className="card hover:shadow-lg transition-shadow duration-300 cursor-pointer group"
               onClick={() => navigate('/seleccion-rol')}>
            <div className="text-center">
              <div className="bg-primary-100 rounded-full p-6 w-24 h-24 mx-auto mb-6 group-hover:bg-primary-200 transition-colors duration-300">
                <Building2 className="h-12 w-12 text-primary-600 mx-auto" />
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-4">
                Módulo Administrativo
              </h3>
              <p className="text-gray-600 mb-6">
                Accede al panel de administración para gestionar reservas, habitaciones, 
                huéspedes y operaciones del hotel.
              </p>
              <div className="space-y-2 text-sm text-gray-500">
                <div className="flex items-center justify-center">
                  <MapPin className="h-4 w-4 mr-2" />
                  Gestión de habitaciones
                </div>
                <div className="flex items-center justify-center">
                  <Users className="h-4 w-4 mr-2" />
                  Control de reservas
                </div>
                <div className="flex items-center justify-center">
                  <Building2 className="h-4 w-4 mr-2" />
                  Dashboard administrativo
                </div>
              </div>
            </div>
          </div>

          {/* Plataforma para Huéspedes */}
          <div className="card hover:shadow-lg transition-shadow duration-300 cursor-pointer group"
               onClick={() => navigate('/huespedes')}>
            <div className="text-center">
              <div className="bg-green-100 rounded-full p-6 w-24 h-24 mx-auto mb-6 group-hover:bg-green-200 transition-colors duration-300">
                <Users className="h-12 w-12 text-green-600 mx-auto" />
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-4">
                Plataforma para Huéspedes
              </h3>
              <p className="text-gray-600 mb-6">
                Explora las experiencias turísticas, solicita servicios y 
                comparte tu retroalimentación.
              </p>
              <div className="space-y-2 text-sm text-gray-500">
                <div className="flex items-center justify-center">
                  <MapPin className="h-4 w-4 mr-2" />
                  Guía turística
                </div>
                <div className="flex items-center justify-center">
                  <Users className="h-4 w-4 mr-2" />
                  Servicios del hotel
                </div>
                <div className="flex items-center justify-center">
                  <Building2 className="h-4 w-4 mr-2" />
                  Retroalimentación
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Información adicional */}
        <div className="mt-16 text-center">
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8 max-w-2xl mx-auto">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              ¿Necesitas ayuda?
            </h3>
            <p className="text-gray-600 mb-4">
              Si tienes problemas para acceder o necesitas asistencia técnica, 
              contacta con el administrador del sistema.
            </p>
            <div className="text-sm text-gray-500">
              Hotel Casa Josefa - Sistema de Gestión v1.0
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-gray-200 mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center text-gray-500">
            <p>&copy; 2024 Hotel Casa Josefa. Todos los derechos reservados.</p>
          </div>
        </div>
      </footer>
    </div>
  )
}

export default Home
