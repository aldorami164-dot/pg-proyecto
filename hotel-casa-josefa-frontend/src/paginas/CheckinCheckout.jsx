import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowLeft, Calendar, RefreshCw, CheckCircle, XCircle, Users, Clock, Home, User, Phone, Mail } from 'lucide-react'
import { checkinService } from '../servicios/checkinService'

const CheckinCheckout = () => {
  const navigate = useNavigate()
  const [pendientesCheckin, setPendientesCheckin] = useState([])
  const [pendientesCheckout, setPendientesCheckout] = useState([])
  const [huespedesActivos, setHuespedesActivos] = useState([])
  const [cargando, setCargando] = useState(true)
  const [tabActivo, setTabActivo] = useState('checkin')

  useEffect(() => {
    cargarDatos()
  }, [])

  const cargarDatos = async () => {
    try {
      setCargando(true)
      // normaliza datos desde backend
      const [checkinData, checkoutData, activosData] = await Promise.all([
        checkinService.obtenerPendientesCheckin(),
        checkinService.obtenerPendientesCheckout(),
        checkinService.obtenerHuespedesActivos()
      ])
      setPendientesCheckin(checkinData)
      setPendientesCheckout(checkoutData)
      setHuespedesActivos(activosData)
    } catch (error) {
      console.error('Error cargando datos:', error)
    } finally {
      setCargando(false)
    }
  }

  const handleCheckin = async (reservaId) => {
    try {
      const datos = {
        notas_checkin: 'Check-in realizado desde el sistema',
        numero_personas_real: 1 // Se puede hacer dinámico
      }
      
      await checkinService.realizarCheckin(reservaId, datos)
      alert('Check-in realizado exitosamente')
      cargarDatos()
    } catch (error) {
      console.error('Error realizando check-in:', error)
      alert('Error al realizar check-in')
    }
  }

  const handleCheckout = async (reservaId) => {
    try {
      const datos = {
        notas_checkout: 'Check-out realizado desde el sistema',
        gastos_adicionales: 0
      }
      
      await checkinService.realizarCheckout(reservaId, datos)
      alert('Check-out realizado exitosamente')
      cargarDatos()
    } catch (error) {
      console.error('Error realizando check-out:', error)
      alert('Error al realizar check-out')
    }
  }

  const tabs = [
    { id: 'checkin', nombre: 'Check-ins Pendientes', count: pendientesCheckin.length },
    { id: 'checkout', nombre: 'Check-outs Pendientes', count: pendientesCheckout.length },
    { id: 'activos', nombre: 'Huéspedes Activos', count: huespedesActivos.length }
  ]

  const renderReservaCard = (reserva, tipo) => (
    <div key={reserva.id} className="card hover:shadow-lg transition-shadow duration-300">
      <div className="flex justify-between items-start mb-4">
        <div>
          <h3 className="text-lg font-semibold text-gray-900">
            Reserva #{reserva.codigo_reserva}
          </h3>
          <p className="text-sm text-gray-600">
            {reserva.huesped?.nombre} {reserva.huesped?.apellido}
          </p>
        </div>
        <span className={`px-3 py-1 rounded-full text-sm font-medium ${
          tipo === 'checkin' ? 'bg-blue-100 text-blue-800' : 'bg-yellow-100 text-yellow-800'
        }`}>
          {tipo === 'checkin' ? 'Pendiente Check-in' : 'Pendiente Check-out'}
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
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
            <p className="text-sm text-gray-600">
              {tipo === 'checkin' ? 'Check-in' : 'Check-out'}
            </p>
            <p className="font-medium">
              {new Date(tipo === 'checkin' ? reserva.fecha_checkin : reserva.fecha_checkout).toLocaleDateString()}
            </p>
          </div>
        </div>

        <div className="flex items-center">
          <Users className="h-5 w-5 text-gray-400 mr-2" />
          <div>
            <p className="text-sm text-gray-600">Huéspedes</p>
            <p className="font-medium">
              {reserva.numero_adultos} adultos, {reserva.numero_ninos} niños
            </p>
          </div>
        </div>
      </div>

      <div className="flex space-x-2">
        <button
          onClick={() => tipo === 'checkin' ? handleCheckin(reserva.id) : handleCheckout(reserva.id)}
          className={`flex-1 flex items-center justify-center py-2 px-4 rounded-lg text-sm font-medium transition-colors duration-200 ${
            tipo === 'checkin' 
              ? 'bg-green-600 hover:bg-green-700 text-white' 
              : 'bg-yellow-600 hover:bg-yellow-700 text-white'
          }`}
        >
          {tipo === 'checkin' ? (
            <>
              <CheckCircle className="h-4 w-4 mr-2" />
              Realizar Check-in
            </>
          ) : (
            <>
              <XCircle className="h-4 w-4 mr-2" />
              Realizar Check-out
            </>
          )}
        </button>
        <button className="flex-1 btn-secondary text-sm">
          Ver Detalles
        </button>
      </div>
    </div>
  )

  const renderHuespedActivo = (huesped) => (
    <div key={huesped.id} className="card hover:shadow-lg transition-shadow duration-300">
      <div className="flex items-start space-x-4">
        <div className="flex-shrink-0">
          <div className="h-12 w-12 rounded-full bg-primary-100 flex items-center justify-center">
            <User className="h-6 w-6 text-primary-600" />
          </div>
        </div>
        
        <div className="flex-1">
          <div className="flex justify-between items-start">
            <div>
              <h3 className="text-lg font-semibold text-gray-900">
                {huesped.nombre} {huesped.apellido}
              </h3>
              <p className="text-sm text-gray-600">
                Habitación {huesped.habitacion?.numero}
              </p>
            </div>
            <span className="px-2 py-1 bg-green-100 text-green-800 text-xs font-medium rounded-full">
              Activo
            </span>
          </div>

          <div className="mt-2 grid grid-cols-1 md:grid-cols-2 gap-2 text-sm text-gray-600">
            <div className="flex items-center">
              <Phone className="h-4 w-4 mr-2" />
              {huesped.telefono}
            </div>
            <div className="flex items-center">
              <Mail className="h-4 w-4 mr-2" />
              {huesped.email}
            </div>
            <div className="flex items-center">
              <Calendar className="h-4 w-4 mr-2" />
              Check-in: {new Date(huesped.fecha_checkin).toLocaleDateString()}
            </div>
            <div className="flex items-center">
              <Clock className="h-4 w-4 mr-2" />
              Check-out: {new Date(huesped.fecha_checkout).toLocaleDateString()}
            </div>
          </div>

          <div className="mt-3 flex space-x-2">
            <button className="flex-1 btn-secondary text-sm">
              Ver Detalles
            </button>
            <button className="flex-1 bg-yellow-600 hover:bg-yellow-700 text-white py-2 px-4 rounded-lg text-sm font-medium transition-colors duration-200">
              Check-out
            </button>
          </div>
        </div>
      </div>
    </div>
  )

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
              <h1 className="text-2xl font-bold text-gray-900">Check-in / Check-out</h1>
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
        {/* Tabs */}
        <div className="mb-8">
          <div className="border-b border-gray-200">
            <nav className="-mb-px flex space-x-8">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setTabActivo(tab.id)}
                  className={`py-2 px-1 border-b-2 font-medium text-sm ${
                    tabActivo === tab.id
                      ? 'border-primary-500 text-primary-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  {tab.nombre}
                  <span className={`ml-2 py-0.5 px-2 rounded-full text-xs ${
                    tabActivo === tab.id
                      ? 'bg-primary-100 text-primary-600'
                      : 'bg-gray-100 text-gray-600'
                  }`}>
                    {tab.count}
                  </span>
                </button>
              ))}
            </nav>
          </div>
        </div>

        {/* Content */}
        {cargando ? (
          <div className="flex justify-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
          </div>
        ) : (
          <div className="space-y-6">
            {tabActivo === 'checkin' && (
              <>
                {pendientesCheckin.length > 0 ? (
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {pendientesCheckin.map(reserva => renderReservaCard(reserva, 'checkin'))}
                  </div>
                ) : (
                  <div className="text-center py-12">
                    <CheckCircle className="h-16 w-16 text-gray-300 mx-auto mb-4" />
                    <p className="text-gray-500">No hay check-ins pendientes</p>
                  </div>
                )}
              </>
            )}

            {tabActivo === 'checkout' && (
              <>
                {pendientesCheckout.length > 0 ? (
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {pendientesCheckout.map(reserva => renderReservaCard(reserva, 'checkout'))}
                  </div>
                ) : (
                  <div className="text-center py-12">
                    <XCircle className="h-16 w-16 text-gray-300 mx-auto mb-4" />
                    <p className="text-gray-500">No hay check-outs pendientes</p>
                  </div>
                )}
              </>
            )}

            {tabActivo === 'activos' && (
              <>
                {huespedesActivos.length > 0 ? (
                  <div className="space-y-4">
                    {huespedesActivos.map(huesped => renderHuespedActivo(huesped))}
                  </div>
                ) : (
                  <div className="text-center py-12">
                    <Users className="h-16 w-16 text-gray-300 mx-auto mb-4" />
                    <p className="text-gray-500">No hay huéspedes activos</p>
                  </div>
                )}
              </>
            )}
          </div>
        )}
      </main>
    </div>
  )
}

export default CheckinCheckout
