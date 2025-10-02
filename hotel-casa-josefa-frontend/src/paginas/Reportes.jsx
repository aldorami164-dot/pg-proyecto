import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowLeft, BarChart3, Download, FileText, Calendar, TrendingUp, Users, Home, DollarSign, RefreshCw } from 'lucide-react'
import { checkinService } from '../servicios/checkinService'
import { habitacionesService } from '../servicios/habitacionesService'
import { reservasService } from '../servicios/reservasService'

const Reportes = () => {
  const navigate = useNavigate()
  const [reportes, setReportes] = useState({
    ocupacion: {},
    ingresos: {},
    reservas: {},
    huespedes: {}
  })
  const [cargando, setCargando] = useState(true)
  const [filtros, setFiltros] = useState({
    fechaInicio: new Date().toISOString().split('T')[0],
    fechaFin: new Date().toISOString().split('T')[0],
    tipo: 'diario'
  })

  useEffect(() => {
    cargarReportes()
  }, [filtros])

  const cargarReportes = async () => {
    try {
      setCargando(true)
      
      // Cargar datos de reportes
      // normaliza datos desde backend
      const [ocupacionData, resumenDia, reservasData] = await Promise.all([
        habitacionesService.obtenerOcupacion(),
        checkinService.obtenerResumenDia(),
        reservasService.obtenerPorFecha(filtros.fechaInicio)
      ])
      setReportes({
        ocupacion: ocupacionData,
        ingresos: resumenDia.estadisticas || {},
        reservas: reservasData,
        huespedes: resumenDia.huespedes_activos || {}
      })
    } catch (error) {
      console.error('Error cargando reportes:', error)
    } finally {
      setCargando(false)
    }
  }

  const handleFiltroChange = (campo, valor) => {
    setFiltros(prev => ({ ...prev, [campo]: valor }))
  }

  const exportarPDF = () => {
    // Simular exportación a PDF
    alert('Funcionalidad de exportación a PDF en desarrollo')
  }

  const exportarExcel = () => {
    // Simular exportación a Excel
    alert('Funcionalidad de exportación a Excel en desarrollo')
  }

  const cardsReporte = [
    {
      titulo: 'Ocupación Actual',
      valor: `${reportes.ocupacion.habitaciones_ocupadas || 0}/${reportes.ocupacion.total_habitaciones || 0}`,
      subtitulo: 'Habitaciones',
      icono: Home,
      color: 'blue',
      porcentaje: reportes.ocupacion.total_habitaciones ? 
        Math.round((reportes.ocupacion.habitaciones_ocupadas / reportes.ocupacion.total_habitaciones) * 100) : 0
    },
    {
      titulo: 'Ingresos del Día',
      valor: `$${(reportes.ingresos.ingresos_dia || 0).toLocaleString()}`,
      subtitulo: 'Total recaudado',
      icono: DollarSign,
      color: 'green',
      porcentaje: 0
    },
    {
      titulo: 'Check-ins Hoy',
      valor: reportes.ingresos.checkins_pendientes || 0,
      subtitulo: 'Pendientes',
      icono: Users,
      color: 'yellow',
      porcentaje: 0
    },
    {
      titulo: 'Check-outs Hoy',
      valor: reportes.ingresos.checkouts_pendientes || 0,
      subtitulo: 'Pendientes',
      icono: Calendar,
      color: 'purple',
      porcentaje: 0
    }
  ]

  const getColorClasses = (color) => {
    const colors = {
      blue: 'bg-blue-100 text-blue-600',
      green: 'bg-green-100 text-green-600',
      yellow: 'bg-yellow-100 text-yellow-600',
      purple: 'bg-purple-100 text-purple-600'
    }
    return colors[color] || colors.blue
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
              <BarChart3 className="h-8 w-8 text-primary-600 mr-3" />
              <h1 className="text-2xl font-bold text-gray-900">Reportes y Estadísticas</h1>
            </div>
            <div className="flex items-center space-x-4">
              <button
                onClick={cargarReportes}
                disabled={cargando}
                className="flex items-center text-sm text-gray-600 hover:text-gray-900 transition-colors duration-200"
              >
                <RefreshCw className={`h-4 w-4 mr-2 ${cargando ? 'animate-spin' : ''}`} />
                Actualizar
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Filtros */}
        <div className="card mb-8">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Filtros de Reporte</h3>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Fecha Inicio
              </label>
              <input
                type="date"
                value={filtros.fechaInicio}
                onChange={(e) => handleFiltroChange('fechaInicio', e.target.value)}
                className="input-field"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Fecha Fin
              </label>
              <input
                type="date"
                value={filtros.fechaFin}
                onChange={(e) => handleFiltroChange('fechaFin', e.target.value)}
                className="input-field"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Tipo de Reporte
              </label>
              <select
                value={filtros.tipo}
                onChange={(e) => handleFiltroChange('tipo', e.target.value)}
                className="input-field"
              >
                <option value="diario">Diario</option>
                <option value="semanal">Semanal</option>
                <option value="mensual">Mensual</option>
                <option value="anual">Anual</option>
              </select>
            </div>

            <div className="flex items-end">
              <button
                onClick={cargarReportes}
                className="btn-primary w-full"
              >
                Generar Reporte
              </button>
            </div>
          </div>
        </div>

        {/* Cards de resumen */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {cardsReporte.map((card, index) => {
            const Icono = card.icono
            return (
              <div key={index} className="card">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600 mb-1">
                      {card.titulo}
                    </p>
                    <p className="text-2xl font-bold text-gray-900">
                      {cargando ? '...' : card.valor}
                    </p>
                    <p className="text-sm text-gray-500">
                      {card.subtitulo}
                    </p>
                  </div>
                  <div className={`p-3 rounded-full ${getColorClasses(card.color)}`}>
                    <Icono className="h-6 w-6" />
                  </div>
                </div>
                {card.porcentaje > 0 && (
                  <div className="mt-4">
                    <div className="flex justify-between text-sm text-gray-600 mb-1">
                      <span>Ocupación</span>
                      <span>{card.porcentaje}%</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div 
                        className={`h-2 rounded-full ${card.color.replace('100', '600')}`}
                        style={{ width: `${card.porcentaje}%` }}
                      ></div>
                    </div>
                  </div>
                )}
              </div>
            )
          })}
        </div>

        {/* Gráficos y tablas */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          {/* Gráfico de ocupación */}
          <div className="card">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              Ocupación por Día
            </h3>
            <div className="h-64 flex items-center justify-center bg-gray-50 rounded-lg">
              <div className="text-center">
                <TrendingUp className="h-12 w-12 text-gray-400 mx-auto mb-2" />
                <p className="text-gray-500">Gráfico de ocupación</p>
                <p className="text-sm text-gray-400">En desarrollo</p>
              </div>
            </div>
          </div>

          {/* Gráfico de ingresos */}
          <div className="card">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              Ingresos por Día
            </h3>
            <div className="h-64 flex items-center justify-center bg-gray-50 rounded-lg">
              <div className="text-center">
                <BarChart3 className="h-12 w-12 text-gray-400 mx-auto mb-2" />
                <p className="text-gray-500">Gráfico de ingresos</p>
                <p className="text-sm text-gray-400">En desarrollo</p>
              </div>
            </div>
          </div>
        </div>

        {/* Tabla de reservas recientes */}
        <div className="card">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-semibold text-gray-900">
              Reservas Recientes
            </h3>
            <div className="flex space-x-2">
              <button
                onClick={exportarPDF}
                className="btn-secondary flex items-center"
              >
                <FileText className="h-4 w-4 mr-2" />
                PDF
              </button>
              <button
                onClick={exportarExcel}
                className="btn-primary flex items-center"
              >
                <Download className="h-4 w-4 mr-2" />
                Excel
              </button>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Reserva
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Huésped
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Habitación
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Fechas
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Total
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Estado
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
                ) : (reportes.reservas.reservas || []).length > 0 ? (
                  (reportes.reservas.reservas || []).slice(0, 10).map((reserva) => (
                    <tr key={reserva.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                        #{reserva.codigo_reserva}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {reserva.huesped?.nombre} {reserva.huesped?.apellido}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {reserva.habitacion?.numero}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        <div>
                          <div>In: {new Date(reserva.fecha_checkin).toLocaleDateString()}</div>
                          <div>Out: {new Date(reserva.fecha_checkout).toLocaleDateString()}</div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        ${reserva.precio_total?.toLocaleString()}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                          reserva.estado === 'confirmada' ? 'bg-green-100 text-green-800' :
                          reserva.estado === 'checkin' ? 'bg-blue-100 text-blue-800' :
                          reserva.estado === 'checkout' ? 'bg-yellow-100 text-yellow-800' :
                          'bg-red-100 text-red-800'
                        }`}>
                          {reserva.estado}
                        </span>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="6" className="px-6 py-12 text-center">
                      <BarChart3 className="h-16 w-16 text-gray-300 mx-auto mb-4" />
                      <p className="text-gray-500">No hay datos para mostrar</p>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Nota de desarrollo */}
        <div className="mt-8 bg-blue-50 border border-blue-200 rounded-xl p-6">
          <h3 className="text-lg font-semibold text-blue-800 mb-2">
            📊 Reportes Avanzados
          </h3>
          <p className="text-blue-700 mb-4">
            Los reportes avanzados con gráficos interactivos y exportación a PDF/Excel 
            se implementarán en las siguientes fases del proyecto.
          </p>
          <div className="text-sm text-blue-600">
            <p>Funcionalidades planificadas:</p>
            <ul className="mt-2 space-y-1">
              <li>• Gráficos interactivos con Chart.js</li>
              <li>• Exportación a PDF con jsPDF</li>
              <li>• Exportación a Excel con SheetJS</li>
              <li>• Reportes programados por email</li>
              <li>• Dashboard en tiempo real</li>
            </ul>
          </div>
        </div>
      </main>
    </div>
  )
}

export default Reportes
