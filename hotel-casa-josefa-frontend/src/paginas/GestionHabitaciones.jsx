import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowLeft, Home, Plus, Search, Filter, QrCode, Settings, Eye, Edit, Trash2, RefreshCw } from 'lucide-react'
import { habitacionesService } from '../servicios/habitacionesService'
import { tiposHabitacionService } from '../servicios/tiposHabitacionService'
import QRModal from '../componentes/QRModal'

const GestionHabitaciones = () => {
  const navigate = useNavigate()
  const [habitaciones, setHabitaciones] = useState([])
  const [tiposHabitacion, setTiposHabitacion] = useState([])
  const [cargando, setCargando] = useState(true)
  const [filtros, setFiltros] = useState({
    estado: '',
    tipo: '',
    busqueda: ''
  })
  const [qrModal, setQrModal] = useState({
    isOpen: false,
    habitacionId: null,
    numeroHabitacion: ''
  })
  const [mostrarModalCrear, setMostrarModalCrear] = useState(false)
  const [nuevaHabitacion, setNuevaHabitacion] = useState({
    numero: '',
    tipo_habitacion_id: '',
    capacidad: 1,
    precio_noche: 0,
    descripcion: ''
  })

  useEffect(() => {
    cargarDatos()
  }, [])

  const cargarDatos = async () => {
    try {
      setCargando(true)
      const [habitacionesData, tiposData] = await Promise.all([
        habitacionesService.obtenerTodas(filtros),
        tiposHabitacionService.obtenerTodas()
      ])
      
  // normaliza datos desde backend
  setHabitaciones(habitacionesData.habitaciones || [])
  setTiposHabitacion(tiposData || [])
    } catch (error) {
      console.error('Error cargando datos:', error)
    } finally {
      setCargando(false)
    }
  }

  const handleFiltroChange = (campo, valor) => {
    setFiltros(prev => ({ ...prev, [campo]: valor }))
  }

  const handleBuscar = () => {
    cargarDatos()
  }

  const getEstadoColor = (estado) => {
    const colores = {
      'disponible': 'bg-green-100 text-green-800',
      'ocupada': 'bg-red-100 text-red-800',
      'limpieza': 'bg-yellow-100 text-yellow-800',
      'mantenimiento': 'bg-orange-100 text-orange-800',
      'inactiva': 'bg-gray-100 text-gray-800'
    }
    return colores[estado] || 'bg-gray-100 text-gray-800'
  }

  const getEstadoIcono = (estado) => {
    const iconos = {
      'disponible': '✅',
      'ocupada': '🔴',
      'limpieza': '🧹',
      'mantenimiento': '🔧',
      'inactiva': '⏸️'
    }
    return iconos[estado] || '❓'
  }

  const handleGenerarQR = (id, numero) => {
    setQrModal({
      isOpen: true,
      habitacionId: id,
      numeroHabitacion: numero
    })
  }

  const handleCambiarEstado = async (id, nuevoEstado) => {
    try {
      await habitacionesService.cambiarEstado(id, nuevoEstado)
      cargarDatos()
      alert('Estado actualizado exitosamente')
    } catch (error) {
      console.error('Error cambiando estado:', error)
      alert('Error al cambiar estado')
    }
  }

  const handleCrearHabitacion = async () => {
    try {
      await habitacionesService.crear(nuevaHabitacion)
      alert('Habitación creada exitosamente')
      setMostrarModalCrear(false)
      setNuevaHabitacion({
        numero: '',
        tipo_habitacion_id: '',
        capacidad: 1,
        precio_noche: 0,
        descripcion: ''
      })
      cargarDatos()
    } catch (error) {
      console.error('Error creando habitación:', error)
      alert('Error al crear habitación')
    }
  }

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
              <Home className="h-8 w-8 text-primary-600 mr-3" />
              <h1 className="text-2xl font-bold text-gray-900">Gestión de Habitaciones</h1>
            </div>
            <button
              onClick={cargarDatos}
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
                Buscar habitación
              </label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                <input
                  type="text"
                  value={filtros.busqueda}
                  onChange={(e) => handleFiltroChange('busqueda', e.target.value)}
                  className="input-field pl-10"
                  placeholder="Número de habitación..."
                />
              </div>
            </div>

            <div className="min-w-48">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Estado
              </label>
              <select
                value={filtros.estado}
                onChange={(e) => handleFiltroChange('estado', e.target.value)}
                className="input-field"
              >
                <option value="">Todos los estados</option>
                <option value="disponible">Disponible</option>
                <option value="ocupada">Ocupada</option>
                <option value="limpieza">Limpieza</option>
                <option value="mantenimiento">Mantenimiento</option>
                <option value="inactiva">Inactiva</option>
              </select>
            </div>

            <div className="min-w-48">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Tipo
              </label>
              <select
                value={filtros.tipo}
                onChange={(e) => handleFiltroChange('tipo', e.target.value)}
                className="input-field"
              >
                <option value="">Todos los tipos</option>
                {tiposHabitacion.map(tipo => (
                  <option key={tipo.id} value={tipo.id}>
                    {tipo.nombre}
                  </option>
                ))}
              </select>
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

        {/* Grid de habitaciones */}
        {cargando ? (
          <div className="flex justify-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {habitaciones.map((habitacion) => (
              <div key={habitacion.id} className="card hover:shadow-lg transition-shadow duration-300">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900">
                      Habitación {habitacion.numero}
                    </h3>
                    <p className="text-sm text-gray-600">
                      {habitacion.tipo_habitacion?.nombre || 'Sin tipo'}
                    </p>
                  </div>
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${getEstadoColor(habitacion.estado)}`}>
                    {getEstadoIcono(habitacion.estado)} {habitacion.estado}
                  </span>
                </div>

                <div className="space-y-2 mb-4">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Capacidad:</span>
                    <span className="font-medium">{habitacion.tipo_habitacion?.capacidad} personas</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Precio:</span>
                    <span className="font-medium">${habitacion.tipo_habitacion?.precio_noche}</span>
                  </div>
                </div>

                <div className="flex space-x-2">
                  <button
                    onClick={() => handleGenerarQR(habitacion.id, habitacion.numero)}
                    className="flex-1 btn-secondary text-xs flex items-center justify-center"
                  >
                    <QrCode className="h-3 w-3 mr-1" />
                    QR
                  </button>
                  
                  <select
                    value={habitacion.estado}
                    onChange={(e) => handleCambiarEstado(habitacion.id, e.target.value)}
                    className="flex-1 text-xs px-2 py-1 border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-primary-500"
                  >
                    <option value="disponible">Disponible</option>
                    <option value="ocupada">Ocupada</option>
                    <option value="limpieza">Limpieza</option>
                    <option value="mantenimiento">Mantenimiento</option>
                    <option value="inactiva">Inactiva</option>
                  </select>
                </div>

                <div className="mt-3 flex space-x-1">
                  <button className="flex-1 text-xs text-blue-600 hover:text-blue-800 flex items-center justify-center">
                    <Eye className="h-3 w-3 mr-1" />
                    Ver
                  </button>
                  <button className="flex-1 text-xs text-green-600 hover:text-green-800 flex items-center justify-center">
                    <Edit className="h-3 w-3 mr-1" />
                    Editar
                  </button>
                  <button className="flex-1 text-xs text-red-600 hover:text-red-800 flex items-center justify-center">
                    <Trash2 className="h-3 w-3 mr-1" />
                    Eliminar
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {!cargando && habitaciones.length === 0 && (
          <div className="text-center py-12">
            <Home className="h-16 w-16 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500">No se encontraron habitaciones con los filtros aplicados</p>
          </div>
        )}

        {/* Botón agregar habitación */}
        <div className="fixed bottom-6 right-6">
          <button 
            onClick={() => setMostrarModalCrear(true)}
            className="bg-primary-600 hover:bg-primary-700 text-white rounded-full p-4 shadow-lg transition-colors duration-200"
          >
            <Plus className="h-6 w-6" />
          </button>
        </div>

        {/* Modal QR */}
        <QRModal
          isOpen={qrModal.isOpen}
          onClose={() => setQrModal({ isOpen: false, habitacionId: null, numeroHabitacion: '' })}
          habitacionId={qrModal.habitacionId}
          numeroHabitacion={qrModal.numeroHabitacion}
        />

        {/* Modal Crear Habitación */}
        {mostrarModalCrear && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-xl shadow-xl max-w-md w-full">
              <div className="p-6 border-b border-gray-200">
                <div className="flex justify-between items-center">
                  <h2 className="text-xl font-semibold text-gray-900">
                    Crear Nueva Habitación
                  </h2>
                  <button
                    onClick={() => setMostrarModalCrear(false)}
                    className="text-gray-400 hover:text-gray-600"
                  >
                    ✕
                  </button>
                </div>
              </div>

              <div className="p-6 space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Número de Habitación
                  </label>
                  <input
                    type="text"
                    value={nuevaHabitacion.numero}
                    onChange={(e) => setNuevaHabitacion(prev => ({ ...prev, numero: e.target.value }))}
                    className="input-field"
                    placeholder="Ej: 101, 102, A1, B2..."
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Tipo de Habitación
                  </label>
                  <select
                    value={nuevaHabitacion.tipo_habitacion_id}
                    onChange={(e) => setNuevaHabitacion(prev => ({ ...prev, tipo_habitacion_id: e.target.value }))}
                    className="input-field"
                    required
                  >
                    <option value="">Seleccionar tipo</option>
                    {tiposHabitacion.map(tipo => (
                      <option key={tipo.id} value={tipo.id}>
                        {tipo.nombre} - ${tipo.precio_base}/noche
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Capacidad
                    </label>
                    <input
                      type="number"
                      min="1"
                      max="10"
                      value={nuevaHabitacion.capacidad}
                      onChange={(e) => setNuevaHabitacion(prev => ({ ...prev, capacidad: parseInt(e.target.value) }))}
                      className="input-field"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Precio por Noche
                    </label>
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      value={nuevaHabitacion.precio_noche}
                      onChange={(e) => setNuevaHabitacion(prev => ({ ...prev, precio_noche: parseFloat(e.target.value) }))}
                      className="input-field"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Descripción
                  </label>
                  <textarea
                    value={nuevaHabitacion.descripcion}
                    onChange={(e) => setNuevaHabitacion(prev => ({ ...prev, descripcion: e.target.value }))}
                    className="input-field"
                    rows={3}
                    placeholder="Descripción de la habitación..."
                  />
                </div>
              </div>

              <div className="p-6 border-t border-gray-200 flex justify-end space-x-3">
                <button
                  onClick={() => setMostrarModalCrear(false)}
                  className="btn-secondary"
                >
                  Cancelar
                </button>
                <button
                  onClick={handleCrearHabitacion}
                  disabled={!nuevaHabitacion.numero || !nuevaHabitacion.tipo_habitacion_id}
                  className="btn-primary"
                >
                  Crear Habitación
                </button>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  )
}

export default GestionHabitaciones
