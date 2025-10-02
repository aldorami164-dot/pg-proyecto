import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowLeft, Users, Plus, Search, Filter, Eye, Edit, Trash2, RefreshCw, History, User } from 'lucide-react'
import { huespedesService } from '../servicios/huespedesService'

const GestionHuespedes = () => {
  const navigate = useNavigate()
  const [huespedes, setHuespedes] = useState([])
  const [cargando, setCargando] = useState(true)
  const [filtros, setFiltros] = useState({
    busqueda: '',
    documento: ''
  })
  const [paginacion, setPaginacion] = useState({
    pagina: 1,
    limite: 10,
    total: 0
  })

  useEffect(() => {
    cargarHuespedes()
  }, [paginacion.pagina, filtros])

  const cargarHuespedes = async () => {
    try {
      setCargando(true)
      const response = await huespedesService.obtenerTodas({
        ...filtros,
        pagina: paginacion.pagina,
        limite: paginacion.limite
      })
      
      // normaliza datos desde backend
      setHuespedes((response.huespedes || []).map(h => ({
        ...h,
        activo: true,
        fecha_registro: h.creado_en
      })))
      setPaginacion(prev => ({
        ...prev,
        total: response.total || 0
      }))
    } catch (error) {
      console.error('Error cargando huéspedes:', error)
    } finally {
      setCargando(false)
    }
  }

  const handleFiltroChange = (campo, valor) => {
    setFiltros(prev => ({ ...prev, [campo]: valor }))
    setPaginacion(prev => ({ ...prev, pagina: 1 }))
  }

  const handleBuscar = () => {
    cargarHuespedes()
  }

  const handleEliminar = async (id) => {
    if (window.confirm('¿Estás seguro de que quieres eliminar este huésped?')) {
      try {
        await huespedesService.eliminar(id)
        cargarHuespedes()
        alert('Huésped eliminado exitosamente')
      } catch (error) {
        console.error('Error eliminando huésped:', error)
        alert('Error al eliminar huésped')
      }
    }
  }

  const handleVerHistorial = async (id) => {
    try {
      const historial = await huespedesService.obtenerHistorial(id)
      // Aquí podrías abrir un modal o navegar a una página de historial
      console.log('Historial:', historial)
      alert('Funcionalidad de historial en desarrollo')
    } catch (error) {
      console.error('Error cargando historial:', error)
      alert('Error al cargar historial')
    }
  }

  const totalPaginas = Math.ceil(paginacion.total / paginacion.limite)

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div className="flex items-center">
              <button
                onClick={() => navigate('/dashboard')}
                className="flex items-center text-gray-600 hover:text-gray-900 transition-colors duration-200 mr-6"
              >
                <ArrowLeft className="h-5 w-5 mr-2" />
                Volver al Dashboard
              </button>
              <Users className="h-8 w-8 text-primary-600 mr-3" />
              <h1 className="text-2xl font-bold text-gray-900">Gestión de Huéspedes</h1>
            </div>
            <button
              onClick={cargarHuespedes}
              disabled={cargando}
              className="flex items-center text-sm text-gray-600 hover:text-gray-900 transition-colors duration-200"
            >
              <RefreshCw className={`h-4 w-4 mr-2 ${cargando ? 'animate-spin' : ''}`} />
              Actualizar
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Filtros */}
        <div className="card mb-8">
          <div className="flex flex-wrap gap-4 items-end">
            <div className="flex-1 min-w-64">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Buscar por nombre o email
              </label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                <input
                  type="text"
                  value={filtros.busqueda}
                  onChange={(e) => handleFiltroChange('busqueda', e.target.value)}
                  className="input-field pl-10"
                  placeholder="Nombre, email..."
                />
              </div>
            </div>

            <div className="min-w-48">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Documento de identidad
              </label>
              <input
                type="text"
                value={filtros.documento}
                onChange={(e) => handleFiltroChange('documento', e.target.value)}
                className="input-field"
                placeholder="Número de documento..."
              />
            </div>

            <button
              onClick={handleBuscar}
              className="btn-primary flex items-center"
            >
              <Filter className="h-4 w-4 mr-2" />
              Filtrar
            </button>
          </div>
        </div>

        {/* Tabla de huéspedes */}
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Huésped
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Documento
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Contacto
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Estado
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Registro
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Acciones
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {cargando ? (
                  <tr>
                    <td colSpan="6" className="px-6 py-12 text-center">
                      <div className="flex justify-center">
                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
                      </div>
                    </td>
                  </tr>
                ) : huespedes.length > 0 ? (
                  huespedes.map((huesped) => (
                    <tr key={huesped.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <div className="flex-shrink-0 h-10 w-10">
                            <div className="h-10 w-10 rounded-full bg-primary-100 flex items-center justify-center">
                              <User className="h-5 w-5 text-primary-600" />
                            </div>
                          </div>
                          <div className="ml-4">
                            <div className="text-sm font-medium text-gray-900">
                              {huesped.nombre} {huesped.apellido}
                            </div>
                            <div className="text-sm text-gray-500">
                              ID: {huesped.id}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">{huesped.documento_identidad}</div>
                        <div className="text-sm text-gray-500">{huesped.tipo_documento}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">{huesped.email}</div>
                        <div className="text-sm text-gray-500">{huesped.telefono}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                          huesped.activo 
                            ? 'bg-green-100 text-green-800' 
                            : 'bg-red-100 text-red-800'
                        }`}>
                          {huesped.activo ? 'Activo' : 'Inactivo'}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {new Date(huesped.fecha_registro).toLocaleDateString()}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                        <div className="flex justify-end space-x-2">
                          <button
                            onClick={() => handleVerHistorial(huesped.id)}
                            className="text-blue-600 hover:text-blue-900"
                            title="Ver historial"
                          >
                            <History className="h-4 w-4" />
                          </button>
                          <button
                            className="text-green-600 hover:text-green-900"
                            title="Editar"
                          >
                            <Edit className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => handleEliminar(huesped.id)}
                            className="text-red-600 hover:text-red-900"
                            title="Eliminar"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="6" className="px-6 py-12 text-center">
                      <Users className="h-16 w-16 text-gray-300 mx-auto mb-4" />
                      <p className="text-gray-500">No se encontraron huéspedes</p>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Paginación */}
        {!cargando && huespedes.length > 0 && (
          <div className="flex items-center justify-between mt-6">
            <div className="text-sm text-gray-700">
              Mostrando {((paginacion.pagina - 1) * paginacion.limite) + 1} a{' '}
              {Math.min(paginacion.pagina * paginacion.limite, paginacion.total)} de{' '}
              {paginacion.total} resultados
            </div>
            <div className="flex space-x-2">
              <button
                onClick={() => setPaginacion(prev => ({ ...prev, pagina: prev.pagina - 1 }))}
                disabled={paginacion.pagina === 1}
                className="px-3 py-2 text-sm font-medium text-gray-500 bg-white border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Anterior
              </button>
              <span className="px-3 py-2 text-sm font-medium text-gray-700 bg-gray-100 border border-gray-300 rounded-md">
                {paginacion.pagina} de {totalPaginas}
              </span>
              <button
                onClick={() => setPaginacion(prev => ({ ...prev, pagina: prev.pagina + 1 }))}
                disabled={paginacion.pagina === totalPaginas}
                className="px-3 py-2 text-sm font-medium text-gray-500 bg-white border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Siguiente
              </button>
            </div>
          </div>
        )}

        {/* Botón agregar huésped */}
        <div className="fixed bottom-6 right-6">
          <button className="bg-primary-600 hover:bg-primary-700 text-white rounded-full p-4 shadow-lg transition-colors duration-200">
            <Plus className="h-6 w-6" />
          </button>
        </div>
      </main>
    </div>
  )
}

export default GestionHuespedes
