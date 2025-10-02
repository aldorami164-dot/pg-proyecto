import { useNavigate } from 'react-router-dom'
import { ArrowLeft, Shield, UserCheck, Settings } from 'lucide-react'

const SeleccionRol = () => {
  const navigate = useNavigate()

  const roles = [
    {
      id: 'recepcion',
      nombre: 'Recepción',
      descripcion: 'Gestión de check-in/check-out, reservas y atención al huésped',
      icono: UserCheck,
      color: 'blue',
      funcionalidades: [
        'Check-in y check-out de huéspedes',
        'Gestión de reservas',
        'Atención al cliente',
        'Solicitudes de servicios'
      ]
    },
    {
      id: 'administrador',
      nombre: 'Administrador',
      descripcion: 'Control total del sistema, configuración y reportes',
      icono: Settings,
      color: 'purple',
      funcionalidades: [
        'Gestión completa del hotel',
        'Configuración de precios',
        'Reportes y estadísticas',
        'Administración de usuarios'
      ]
    }
  ]

  const handleSeleccionRol = (rol) => {
    navigate('/login', { state: { rol } })
  }

  const getColorClasses = (color) => {
    const colors = {
      blue: {
        bg: 'bg-blue-100',
        hover: 'hover:bg-blue-200',
        text: 'text-blue-600',
        border: 'border-blue-200'
      },
      purple: {
        bg: 'bg-purple-100',
        hover: 'hover:bg-purple-200',
        text: 'text-purple-600',
        border: 'border-purple-200'
      }
    }
    return colors[color] || colors.blue
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      {/* Header */}
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div className="flex items-center">
              <button
                onClick={() => navigate('/')}
                className="flex items-center text-gray-600 hover:text-gray-900 transition-colors duration-200"
              >
                <ArrowLeft className="h-5 w-5 mr-2" />
                Volver al inicio
              </button>
            </div>
            <div className="flex items-center">
              <Shield className="h-8 w-8 text-primary-600 mr-3" />
              <h1 className="text-2xl font-bold text-gray-900">Módulo Administrativo</h1>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="text-center mb-12">
          <h2 className="text-4xl font-bold text-gray-900 mb-4">
            Selecciona tu Rol
          </h2>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Elige el tipo de acceso que necesitas para continuar con el proceso de autenticación
          </p>
        </div>

        {/* Cards de roles */}
        <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
          {roles.map((rol) => {
            const Icono = rol.icono
            const colorClasses = getColorClasses(rol.color)
            
            return (
              <div
                key={rol.id}
                className={`card hover:shadow-lg transition-all duration-300 cursor-pointer group border-2 ${colorClasses.border} hover:border-opacity-50`}
                onClick={() => handleSeleccionRol(rol.id)}
              >
                <div className="text-center">
                  <div className={`${colorClasses.bg} rounded-full p-6 w-24 h-24 mx-auto mb-6 group-hover:scale-110 transition-transform duration-300`}>
                    <Icono className={`h-12 w-12 ${colorClasses.text} mx-auto`} />
                  </div>
                  
                  <h3 className="text-2xl font-bold text-gray-900 mb-4">
                    {rol.nombre}
                  </h3>
                  
                  <p className="text-gray-600 mb-6">
                    {rol.descripcion}
                  </p>

                  <div className="space-y-3">
                    <h4 className="font-semibold text-gray-800 mb-3">Funcionalidades:</h4>
                    <ul className="space-y-2 text-sm text-gray-600">
                      {rol.funcionalidades.map((funcionalidad, index) => (
                        <li key={index} className="flex items-center">
                          <div className={`w-2 h-2 rounded-full ${colorClasses.bg.replace('100', '400')} mr-3`}></div>
                          {funcionalidad}
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="mt-8">
                    <button className={`btn-primary w-full ${colorClasses.bg.replace('100', '600')} ${colorClasses.hover.replace('200', '700')}`}>
                      Seleccionar {rol.nombre}
                    </button>
                  </div>
                </div>
              </div>
            )
          })}
        </div>

        {/* Información de seguridad */}
        <div className="mt-16">
          <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-6 max-w-2xl mx-auto">
            <div className="flex items-start">
              <Shield className="h-6 w-6 text-yellow-600 mr-3 mt-0.5" />
              <div>
                <h3 className="text-lg font-semibold text-yellow-800 mb-2">
                  Información de Seguridad
                </h3>
                <p className="text-yellow-700 text-sm">
                  Cada rol tiene permisos específicos. Asegúrate de seleccionar el rol correcto 
                  para acceder a las funcionalidades que necesitas. Si no estás seguro, 
                  contacta con el administrador del sistema.
                </p>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}

export default SeleccionRol
