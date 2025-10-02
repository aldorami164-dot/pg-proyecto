import { useState, useEffect } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../contextos/AuthContext'
import { ArrowLeft, Eye, EyeOff, Shield, UserCheck, Settings } from 'lucide-react'

const Login = () => {
  const navigate = useNavigate()
  const location = useLocation()
  const { login, estaAutenticado } = useAuth()
  
  const [formData, setFormData] = useState({
    username: '',
    password: ''
  })
  const [mostrarPassword, setMostrarPassword] = useState(false)
  const [cargando, setCargando] = useState(false)
  const [error, setError] = useState('')
  
  const rol = location.state?.rol || 'recepcion'

  useEffect(() => {
    if (estaAutenticado) {
      navigate('/dashboard')
    }
  }, [estaAutenticado, navigate])

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: value
    }))
    if (error) setError('')
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setCargando(true)
    setError('')

    try {
      const resultado = await login(formData)
      
      if (resultado.exito) {
        navigate('/dashboard')
      } else {
        setError(resultado.mensaje)
      }
    } catch (error) {
      setError('Error inesperado. Intenta nuevamente.')
    } finally {
      setCargando(false)
    }
  }

  const rolInfo = {
    recepcion: {
      nombre: 'Recepción',
      icono: UserCheck,
      color: 'blue',
      descripcion: 'Acceso a funciones de recepción y atención al huésped'
    },
    administrador: {
      nombre: 'Administrador',
      icono: Settings,
      color: 'purple',
      descripcion: 'Acceso completo al sistema de gestión'
    }
  }

  const infoRol = rolInfo[rol] || rolInfo.recepcion
  const IconoRol = infoRol.icono

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
        {/* Header */}
        <div className="text-center">
          <button
            onClick={() => navigate('/seleccion-rol')}
            className="flex items-center text-gray-600 hover:text-gray-900 transition-colors duration-200 mb-6"
          >
            <ArrowLeft className="h-5 w-5 mr-2" />
            Cambiar rol
          </button>

          <div className="flex justify-center mb-6">
            <div className={`bg-${infoRol.color}-100 rounded-full p-4`}>
              <IconoRol className={`h-8 w-8 text-${infoRol.color}-600`} />
            </div>
          </div>

          <h2 className="text-3xl font-bold text-gray-900">
            Iniciar Sesión
          </h2>
          <p className="mt-2 text-sm text-gray-600">
            {infoRol.descripcion}
          </p>
          <div className="mt-2">
            <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-${infoRol.color}-100 text-${infoRol.color}-800`}>
              <Shield className="h-4 w-4 mr-1" />
              {infoRol.nombre}
            </span>
          </div>
        </div>

        {/* Formulario de login */}
        <div className="card">
          <form className="space-y-6" onSubmit={handleSubmit}>
            {error && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                <p className="text-sm text-red-600">{error}</p>
              </div>
            )}

            <div>
              <label htmlFor="username" className="block text-sm font-medium text-gray-700 mb-2">
                Nombre de usuario
              </label>
                <input
                  id="username"
                  name="username"
                  type="text"
                  required
                  value={formData.username}
                  onChange={handleChange}
                  className="input-field"
                  placeholder="admin o admin@casajosefa.com"
                  disabled={cargando}
                />
            </div>

            <div>
              <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-2">
                Contraseña
              </label>
              <div className="relative">
                <input
                  id="password"
                  name="password"
                  type={mostrarPassword ? 'text' : 'password'}
                  required
                  value={formData.password}
                  onChange={handleChange}
                  className="input-field pr-10"
                  placeholder="Ingresa tu contraseña"
                  disabled={cargando}
                />
                <button
                  type="button"
                  className="absolute inset-y-0 right-0 pr-3 flex items-center"
                  onClick={() => setMostrarPassword(!mostrarPassword)}
                  disabled={cargando}
                >
                  {mostrarPassword ? (
                    <EyeOff className="h-5 w-5 text-gray-400" />
                  ) : (
                    <Eye className="h-5 w-5 text-gray-400" />
                  )}
                </button>
              </div>
            </div>

            <div>
              <button
                type="submit"
                disabled={cargando}
                className={`w-full btn-primary ${cargando ? 'opacity-50 cursor-not-allowed' : ''}`}
              >
                {cargando ? (
                  <div className="flex items-center justify-center">
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                    Iniciando sesión...
                  </div>
                ) : (
                  'Iniciar Sesión'
                )}
              </button>
            </div>
          </form>
        </div>

        {/* Información adicional */}
        <div className="text-center">
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-4">
            <h4 className="text-sm font-semibold text-blue-800 mb-2">Credenciales de Prueba</h4>
            <div className="text-sm text-blue-700 space-y-1">
              <p><strong>Administrador:</strong> admin / admin123</p>
              <p><strong>Recepción:</strong> recepcion / recepcion123</p>
            </div>
          </div>
          <p className="text-sm text-gray-600">
            ¿Problemas para acceder? Contacta al administrador del sistema
          </p>
        </div>
      </div>
    </div>
  )
}

export default Login
