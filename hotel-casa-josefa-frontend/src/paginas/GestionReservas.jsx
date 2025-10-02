import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowLeft, Calendar, Plus, Search, Filter, Eye, Edit, Trash2, RefreshCw, User, Home, Clock, DollarSign } from 'lucide-react'
import { reservasService } from '../servicios/reservasService'
import { huespedesService } from '../servicios/huespedesService'
import { habitacionesService } from '../servicios/habitacionesService'

const GestionReservas = () => {
  const navigate = useNavigate()
  const [reservas, setReservas] = useState([])
  const [huespedes, setHuespedes] = useState([])
  const [habitaciones, setHabitaciones] = useState([])
  const [cargando, setCargando] = useState(true)
  const [mostrarWizard, setMostrarWizard] = useState(false)
  const [pasoActual, setPasoActual] = useState(1)
  const [filtros, setFiltros] = useState({
    busqueda: '',
    estado: '',
    fecha: ''
  })
  const [nuevaReserva, setNuevaReserva] = useState({
    huesped_id: '',
    habitacion_id: '',
    fecha_checkin: '',
    fecha_checkout: '',
    numero_adultos: 1,
    numero_ninos: 0,
    canal_reserva: 'web',
    notas: ''
  })
  const [nuevoHuesped, setNuevoHuesped] = useState({
    nombre: '',
    apellido: '',
    email: '',
    telefono: '',
    documento_identidad: '',
    tipo_documento: 'DNI',
    nacionalidad: '',
    fecha_nacimiento: '',
    direccion: ''
  })
  const [crearNuevoHuesped, setCrearNuevoHuesped] = useState(false)

  useEffect(() => {
    cargarDatos()
  }, [])

  const cargarDatos = async () => {
    try {
      setCargando(true)
      // normaliza datos desde backend
      const filtrosBackend = {}
      if (filtros.estado) filtrosBackend.estado_id = filtros.estado
      if (filtros.fecha) filtrosBackend.fecha_desde = filtros.fecha
      const [reservasData, huespedesData, habitacionesData] = await Promise.all([
        reservasService.obtenerTodas(filtrosBackend),
        huespedesService.obtenerTodas({ limite: 100 }),
        habitacionesService.obtenerTodas({ estado: 'disponible' })
      ])
      setReservas(reservasData.reservas || [])
      setHuespedes(huespedesData.huespedes || [])
      setHabitaciones(habitacionesData.habitaciones || [])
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

  const handleNuevaReservaChange = (campo, valor) => {
    setNuevaReserva(prev => ({ ...prev, [campo]: valor }))
  }

  const handleSiguientePaso = () => {
    if (pasoActual === 1) {
      // Verificar que se haya seleccionado un huésped o creado uno nuevo
      if (nuevaReserva.huesped_id) {
        setPasoActual(2)
      } else {
        alert('Por favor selecciona un huésped existente o crea uno nuevo')
      }
    } else if (pasoActual === 2) {
      crearReserva()
    }
  }

  const handlePasoAnterior = () => {
    if (pasoActual === 2) {
      setPasoActual(1)
    }
  }

  const handleCrearHuesped = async () => {
    try {
      const huespedCreado = await huespedesService.crear(nuevoHuesped)
      setNuevaReserva(prev => ({ ...prev, huesped_id: huespedCreado.id }))
      setCrearNuevoHuesped(false)
      setNuevoHuesped({
        nombre: '',
        apellido: '',
        email: '',
        telefono: '',
        documento_identidad: '',
        tipo_documento: 'DNI',
        nacionalidad: '',
        fecha_nacimiento: '',
        direccion: ''
      })
      cargarDatos() // Recargar la lista de huéspedes
      alert('Huésped creado exitosamente')
    } catch (error) {
      console.error('Error creando huésped:', error)
      alert('Error al crear huésped')
    }
  }

  const crearReserva = async () => {
    try {
      // Adaptar payload para notas_especiales
      const payload = { ...nuevaReserva }
      if (nuevaReserva.notas) payload.notas_especiales = nuevaReserva.notas
      await reservasService.crear(payload)
      alert('Reserva creada exitosamente')
      setMostrarWizard(false)
      setPasoActual(1)
      setCrearNuevoHuesped(false)
      setNuevaReserva({
        huesped_id: '',
        habitacion_id: '',
        fecha_checkin: '',
        fecha_checkout: '',
        numero_adultos: 1,
        numero_ninos: 0,
        canal_reserva: 'web',
        notas: ''
      })
      setNuevoHuesped({
        nombre: '',
        apellido: '',
        email: '',
        telefono: '',
        documento_identidad: '',
        tipo_documento: 'DNI',
        nacionalidad: '',
        fecha_nacimiento: '',
        direccion: ''
      })
      cargarDatos()
    } catch (error) {
      console.error('Error creando reserva:', error)
      alert('Error al crear reserva')
    }
  }

  const handleCancelarReserva = async (id) => {
    if (window.confirm('¿Estás seguro de que quieres cancelar esta reserva?')) {
      try {
        await reservasService.cancelar(id)
        cargarDatos()
        alert('Reserva cancelada exitosamente')
      } catch (error) {
        console.error('Error cancelando reserva:', error)
        alert('Error al cancelar reserva')
      }
    }
  }

  const getEstadoColor = (estado) => {
    const colores = {
      'confirmada': 'bg-green-100 text-green-800',
      'checkin': 'bg-blue-100 text-blue-800',
      'checkout': 'bg-yellow-100 text-yellow-800',
      'cancelada': 'bg-red-100 text-red-800'
    }
    return colores[estado] || 'bg-gray-100 text-gray-800'
  }

  const calcularPrecioTotal = () => {
    if (!nuevaReserva.habitacion_id || !nuevaReserva.fecha_checkin || !nuevaReserva.fecha_checkout) {
      return 0
    }
    
    const habitacion = habitaciones.find(h => h.id === parseInt(nuevaReserva.habitacion_id))
    if (!habitacion) return 0

    const fechaInicio = new Date(nuevaReserva.fecha_checkin)
    const fechaFin = new Date(nuevaReserva.fecha_checkout)
    const dias = Math.ceil((fechaFin - fechaInicio) / (1000 * 60 * 60 * 24))
    
    return dias * habitacion.precio_noche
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
              <Calendar className="h-8 w-8 text-primary-600 mr-3" />
              <h1 className="text-2xl font-bold text-gray-900">Gestión de Reservas</h1>
            </div>
            <div className="flex items-center space-x-4">
              <button
                onClick={cargarDatos}
                disabled={cargando}
                className="flex items-center text-sm text-gray-600 hover:text-gray-900 transition-colors duration-200"
              >
                <RefreshCw className={`h-4 w-4 mr-2 ${cargando ? 'animate-spin' : ''}`} />
                Actualizar
              </button>
              <button
                onClick={() => setMostrarWizard(true)}
                className="btn-primary flex items-center"
              >
                <Plus className="h-4 w-4 mr-2" />
                Nueva Reserva
              </button>
            </div>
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
                Buscar reserva
              </label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                <input
                  type="text"
                  value={filtros.busqueda}
                  onChange={(e) => handleFiltroChange('busqueda', e.target.value)}
                  className="input-field pl-10"
                  placeholder="Código de reserva, huésped..."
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
                <option value="confirmada">Confirmada</option>
                <option value="checkin">Check-in</option>
                <option value="checkout">Check-out</option>
                <option value="cancelada">Cancelada</option>
              </select>
            </div>

            <div className="min-w-48">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Fecha
              </label>
              <input
                type="date"
                value={filtros.fecha}
                onChange={(e) => handleFiltroChange('fecha', e.target.value)}
                className="input-field"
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

        {/* Lista de reservas */}
        <div className="space-y-4">
          {cargando ? (
            <div className="flex justify-center py-12">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
            </div>
          ) : reservas.length > 0 ? (
            reservas.map((reserva) => (
              <div key={reserva.id} className="card hover:shadow-lg transition-shadow duration-300">
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <div className="flex items-center justify-between mb-4">
                      <div>
                        <h3 className="text-lg font-semibold text-gray-900">
                          Reserva #{reserva.codigo_reserva}
                        </h3>
                        <p className="text-sm text-gray-600">
                          {reserva.huesped?.nombre} {reserva.huesped?.apellido}
                        </p>
                      </div>
                      <span className={`px-3 py-1 rounded-full text-sm font-medium ${getEstadoColor(reserva.estado)}`}>
                        {reserva.estado}
                      </span>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                      <div className="flex items-center">
                        <Home className="h-5 w-5 text-gray-400 mr-2" />
                        <div>
                          <p className="text-sm text-gray-600">Habitación</p>
                          <p className="font-medium">{reserva.habitacion?.numero}</p>
                        </div>
                      </div>

                      <div className="flex items-center">
                        <Calendar className="h-5 w-5 text-gray-400 mr-2" />
                        <div>
                          <p className="text-sm text-gray-600">Check-in</p>
                          <p className="font-medium">{new Date(reserva.fecha_checkin).toLocaleDateString()}</p>
                        </div>
                      </div>

                      <div className="flex items-center">
                        <Clock className="h-5 w-5 text-gray-400 mr-2" />
                        <div>
                          <p className="text-sm text-gray-600">Check-out</p>
                          <p className="font-medium">{new Date(reserva.fecha_checkout).toLocaleDateString()}</p>
                        </div>
                      </div>

                      <div className="flex items-center">
                        <DollarSign className="h-5 w-5 text-gray-400 mr-2" />
                        <div>
                          <p className="text-sm text-gray-600">Total</p>
                          <p className="font-medium">${reserva.precio_total?.toLocaleString()}</p>
                        </div>
                      </div>
                    </div>

                    <div className="mt-4 flex items-center justify-between">
                      <div className="flex items-center space-x-4 text-sm text-gray-600">
                        <span>Adultos: {reserva.numero_adultos}</span>
                        <span>Niños: {reserva.numero_ninos}</span>
                        <span>Canal: {reserva.canal_reserva}</span>
                      </div>
                      <div className="flex space-x-2">
                        <button className="text-blue-600 hover:text-blue-900">
                          <Eye className="h-4 w-4" />
                        </button>
                        <button className="text-green-600 hover:text-green-900">
                          <Edit className="h-4 w-4" />
                        </button>
                        {reserva.estado === 'confirmada' && (
                          <button
                            onClick={() => handleCancelarReserva(reserva.id)}
                            className="text-red-600 hover:text-red-900"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))
          ) : (
            <div className="text-center py-12">
              <Calendar className="h-16 w-16 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500">No se encontraron reservas</p>
            </div>
          )}
        </div>
      </main>

      {/* Wizard de nueva reserva */}
      {mostrarWizard && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-200">
              <div className="flex justify-between items-center">
                <h2 className="text-xl font-semibold text-gray-900">
                  Nueva Reserva - Paso {pasoActual} de 2
                </h2>
                <button
                  onClick={() => setMostrarWizard(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  ✕
                </button>
              </div>
              <div className="mt-4">
                <div className="flex space-x-2">
                  <div className={`flex-1 h-2 rounded ${pasoActual >= 1 ? 'bg-primary-600' : 'bg-gray-200'}`}></div>
                  <div className={`flex-1 h-2 rounded ${pasoActual >= 2 ? 'bg-primary-600' : 'bg-gray-200'}`}></div>
                </div>
              </div>
            </div>

            <div className="p-6">
              {pasoActual === 1 ? (
                <div className="space-y-4">
                  <h3 className="text-lg font-medium text-gray-900 mb-4">Seleccionar o Crear Huésped</h3>
                  
                  {/* Opciones de huésped */}
                  <div className="flex space-x-4 mb-4">
                    <button
                      type="button"
                      onClick={() => setCrearNuevoHuesped(false)}
                      className={`px-4 py-2 rounded-lg text-sm font-medium ${
                        !crearNuevoHuesped 
                          ? 'bg-primary-600 text-white' 
                          : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                      }`}
                    >
                      Seleccionar Existente
                    </button>
                    <button
                      type="button"
                      onClick={() => setCrearNuevoHuesped(true)}
                      className={`px-4 py-2 rounded-lg text-sm font-medium ${
                        crearNuevoHuesped 
                          ? 'bg-primary-600 text-white' 
                          : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                      }`}
                    >
                      Crear Nuevo
                    </button>
                  </div>

                  {!crearNuevoHuesped ? (
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Huésped Existente
                      </label>
                      <select
                        value={nuevaReserva.huesped_id}
                        onChange={(e) => handleNuevaReservaChange('huesped_id', e.target.value)}
                        className="input-field"
                        required
                      >
                        <option value="">Seleccionar huésped</option>
                        {huespedes.map(huesped => (
                          <option key={huesped.id} value={huesped.id}>
                            {huesped.nombre} {huesped.apellido} - {huesped.documento_identidad}
                          </option>
                        ))}
                      </select>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      <h4 className="text-md font-medium text-gray-800">Datos del Nuevo Huésped</h4>
                      
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            Nombre *
                          </label>
                          <input
                            type="text"
                            value={nuevoHuesped.nombre}
                            onChange={(e) => setNuevoHuesped(prev => ({ ...prev, nombre: e.target.value }))}
                            className="input-field"
                            required
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            Apellido *
                          </label>
                          <input
                            type="text"
                            value={nuevoHuesped.apellido}
                            onChange={(e) => setNuevoHuesped(prev => ({ ...prev, apellido: e.target.value }))}
                            className="input-field"
                            required
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            Email
                          </label>
                          <input
                            type="email"
                            value={nuevoHuesped.email}
                            onChange={(e) => setNuevoHuesped(prev => ({ ...prev, email: e.target.value }))}
                            className="input-field"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            Teléfono
                          </label>
                          <input
                            type="tel"
                            value={nuevoHuesped.telefono}
                            onChange={(e) => setNuevoHuesped(prev => ({ ...prev, telefono: e.target.value }))}
                            className="input-field"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            Tipo de Documento
                          </label>
                          <select
                            value={nuevoHuesped.tipo_documento}
                            onChange={(e) => setNuevoHuesped(prev => ({ ...prev, tipo_documento: e.target.value }))}
                            className="input-field"
                          >
                            <option value="DNI">DNI</option>
                            <option value="Pasaporte">Pasaporte</option>
                            <option value="Cédula">Cédula</option>
                          </select>
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            Número de Documento
                          </label>
                          <input
                            type="text"
                            value={nuevoHuesped.documento_identidad}
                            onChange={(e) => setNuevoHuesped(prev => ({ ...prev, documento_identidad: e.target.value }))}
                            className="input-field"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            Nacionalidad
                          </label>
                          <input
                            type="text"
                            value={nuevoHuesped.nacionalidad}
                            onChange={(e) => setNuevoHuesped(prev => ({ ...prev, nacionalidad: e.target.value }))}
                            className="input-field"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            Fecha de Nacimiento
                          </label>
                          <input
                            type="date"
                            value={nuevoHuesped.fecha_nacimiento}
                            onChange={(e) => setNuevoHuesped(prev => ({ ...prev, fecha_nacimiento: e.target.value }))}
                            className="input-field"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Dirección
                        </label>
                        <textarea
                          value={nuevoHuesped.direccion}
                          onChange={(e) => setNuevoHuesped(prev => ({ ...prev, direccion: e.target.value }))}
                          className="input-field"
                          rows={2}
                        />
                      </div>

                      <div className="flex justify-end">
                        <button
                          type="button"
                          onClick={handleCrearHuesped}
                          disabled={!nuevoHuesped.nombre || !nuevoHuesped.apellido}
                          className="btn-primary"
                        >
                          Crear Huésped
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div className="space-y-4">
                  <h3 className="text-lg font-medium text-gray-900 mb-4">Detalles de la Reserva</h3>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Habitación
                      </label>
                      <select
                        value={nuevaReserva.habitacion_id}
                        onChange={(e) => handleNuevaReservaChange('habitacion_id', e.target.value)}
                        className="input-field"
                        required
                      >
                        <option value="">Seleccionar habitación</option>
                        {habitaciones.map(habitacion => (
                          <option key={habitacion.id} value={habitacion.id}>
                            Habitación {habitacion.numero} - {habitacion.tipo_habitacion?.nombre} - ${habitacion.precio_noche}/noche
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Canal de Reserva
                      </label>
                      <select
                        value={nuevaReserva.canal_reserva}
                        onChange={(e) => handleNuevaReservaChange('canal_reserva', e.target.value)}
                        className="input-field"
                      >
                        <option value="web">Web</option>
                        <option value="telefono">Teléfono</option>
                        <option value="presencial">Presencial</option>
                        <option value="agencia">Agencia</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Fecha de Check-in
                      </label>
                      <input
                        type="date"
                        value={nuevaReserva.fecha_checkin}
                        onChange={(e) => handleNuevaReservaChange('fecha_checkin', e.target.value)}
                        className="input-field"
                        required
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Fecha de Check-out
                      </label>
                      <input
                        type="date"
                        value={nuevaReserva.fecha_checkout}
                        onChange={(e) => handleNuevaReservaChange('fecha_checkout', e.target.value)}
                        className="input-field"
                        required
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Número de Adultos
                      </label>
                      <input
                        type="number"
                        min="1"
                        value={nuevaReserva.numero_adultos}
                        onChange={(e) => handleNuevaReservaChange('numero_adultos', parseInt(e.target.value))}
                        className="input-field"
                        required
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Número de Niños
                      </label>
                      <input
                        type="number"
                        min="0"
                        value={nuevaReserva.numero_ninos}
                        onChange={(e) => handleNuevaReservaChange('numero_ninos', parseInt(e.target.value))}
                        className="input-field"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Notas
                    </label>
                    <textarea
                      value={nuevaReserva.notas}
                      onChange={(e) => handleNuevaReservaChange('notas', e.target.value)}
                      className="input-field"
                      rows={3}
                      placeholder="Notas adicionales..."
                    />
                  </div>

                  {nuevaReserva.habitacion_id && nuevaReserva.fecha_checkin && nuevaReserva.fecha_checkout && (
                    <div className="bg-gray-50 p-4 rounded-lg">
                      <h4 className="font-medium text-gray-900 mb-2">Resumen de Precio</h4>
                      <div className="flex justify-between items-center">
                        <span className="text-gray-600">Precio total estimado:</span>
                        <span className="text-xl font-bold text-primary-600">
                          ${calcularPrecioTotal().toLocaleString()}
                        </span>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

            <div className="p-6 border-t border-gray-200 flex justify-between">
              <button
                onClick={pasoActual === 1 ? () => setMostrarWizard(false) : handlePasoAnterior}
                className="btn-secondary"
              >
                {pasoActual === 1 ? 'Cancelar' : 'Anterior'}
              </button>
              <button
                onClick={handleSiguientePaso}
                disabled={
                  (pasoActual === 1 && !nuevaReserva.huesped_id) ||
                  (pasoActual === 2 && (!nuevaReserva.habitacion_id || !nuevaReserva.fecha_checkin || !nuevaReserva.fecha_checkout))
                }
                className="btn-primary"
              >
                {pasoActual === 1 ? 'Siguiente' : 'Crear Reserva'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default GestionReservas
