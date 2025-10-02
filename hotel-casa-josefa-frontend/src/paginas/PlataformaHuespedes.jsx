import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowLeft, MapPin, Star, MessageSquare, Phone, Wifi, Car, Coffee } from 'lucide-react'
import { experienciasService } from '../servicios/experienciasService'

const PlataformaHuespedes = () => {
  const navigate = useNavigate()
  const [experiencias, setExperiencias] = useState([])
  const [cargando, setCargando] = useState(true)

  useEffect(() => {
    cargarExperiencias()
  }, [])

  const cargarExperiencias = async () => {
    try {
  // normaliza datos desde backend
  setExperiencias(response || [])
    } catch (error) {
      console.error('Error cargando experiencias:', error)
    } finally {
      setCargando(false)
    }
  }

  const servicios = [
    { nombre: 'Lavandería', icono: '👕', descripcion: 'Servicio de lavado y planchado' },
    { nombre: 'Cocina', icono: '🍽️', descripcion: 'Servicios gastronómicos' },
    { name: 'WiFi', icono: '📶', descripcion: 'Internet de alta velocidad' },
    { nombre: 'Estacionamiento', icono: '🚗', descripcion: 'Parqueadero seguro' },
    { nombre: 'Room Service', icono: '🏨', descripcion: 'Servicio a la habitación' },
    { nombre: 'Spa', icono: '🧘', descripcion: 'Servicios de relajación' }
  ]

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50">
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
              <MapPin className="h-8 w-8 text-green-600 mr-3" />
              <h1 className="text-2xl font-bold text-gray-900">Plataforma para Huéspedes</h1>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="text-center mb-12">
          <h2 className="text-4xl font-bold text-gray-900 mb-4">
            Bienvenido a Hotel Casa Josefa
          </h2>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Explora las experiencias turísticas, solicita servicios y comparte tu retroalimentación
          </p>
        </div>

        {/* Guía Turística */}
        <section className="mb-12">
          <div className="flex items-center mb-8">
            <MapPin className="h-8 w-8 text-green-600 mr-3" />
            <h3 className="text-2xl font-bold text-gray-900">Guía Turística</h3>
          </div>

          {cargando ? (
            <div className="flex justify-center py-12">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600"></div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {experiencias.length > 0 ? (
                experiencias.map((experiencia, idx) => (
                  <div key={idx} className="card hover:shadow-lg transition-shadow duration-300">
                    <div className="aspect-w-16 aspect-h-9 mb-4">
                      <div className="bg-gray-200 rounded-lg h-48 flex items-center justify-center">
                        <MapPin className="h-12 w-12 text-gray-400" />
                      </div>
                    </div>
                    <h4 className="text-lg font-semibold text-gray-900 mb-2">
                      {experiencia.titulo}
                    </h4>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-500">
                        {experiencia.categoria}
                      </span>
                      {experiencia.precio && (
                        <span className="text-lg font-bold text-green-600">
                          ${experiencia.precio}
                        </span>
                      )}
                    </div>
                  </div>
                ))
              ) : (
                <div className="col-span-full text-center py-12">
                  <MapPin className="h-16 w-16 text-gray-300 mx-auto mb-4" />
                  <p className="text-gray-500">No hay experiencias disponibles en este momento</p>
                </div>
              )}
            </div>
          )}
        </section>

        {/* Servicios del Hotel */}
        <section className="mb-12">
          <div className="flex items-center mb-8">
            <Star className="h-8 w-8 text-blue-600 mr-3" />
            <h3 className="text-2xl font-bold text-gray-900">Servicios del Hotel</h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {servicios.map((servicio, index) => (
              <div key={index} className="card hover:shadow-lg transition-shadow duration-300 cursor-pointer group">
                <div className="text-center">
                  <div className="text-4xl mb-4">{servicio.icono}</div>
                  <h4 className="text-lg font-semibold text-gray-900 mb-2">
                    {servicio.nombre}
                  </h4>
                  <p className="text-gray-600 text-sm mb-4">
                    {servicio.descripcion}
                  </p>
                  <button className="btn-primary w-full group-hover:bg-primary-700 transition-colors duration-200">
                    Solicitar Servicio
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Retroalimentación */}
        <section className="mb-12">
          <div className="flex items-center mb-8">
            <MessageSquare className="h-8 w-8 text-purple-600 mr-3" />
            <h3 className="text-2xl font-bold text-gray-900">Retroalimentación</h3>
          </div>

          <div className="card max-w-2xl mx-auto">
            <div className="text-center mb-6">
              <h4 className="text-lg font-semibold text-gray-900 mb-2">
                Comparte tu Experiencia
              </h4>
              <p className="text-gray-600">
                Tu opinión es importante para nosotros. Ayúdanos a mejorar nuestros servicios.
              </p>
            </div>

            <form className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Tipo de retroalimentación
                </label>
                <select className="input-field">
                  <option value="">Selecciona una opción</option>
                  <option value="sugerencia">Sugerencia</option>
                  <option value="queja">Queja</option>
                  <option value="felicitacion">Felicitación</option>
                  <option value="otro">Otro</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Comentarios
                </label>
                <textarea
                  rows={4}
                  className="input-field"
                  placeholder="Escribe tu comentario aquí..."
                ></textarea>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Calificación
                </label>
                <div className="flex space-x-2">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      className="text-2xl text-gray-300 hover:text-yellow-400 transition-colors duration-200"
                    >
                      ⭐
                    </button>
                  ))}
                </div>
              </div>

              <button type="submit" className="btn-primary w-full">
                Enviar Retroalimentación
              </button>
            </form>
          </div>
        </section>

        {/* Información de contacto */}
        <section className="bg-white rounded-xl shadow-sm border border-gray-200 p-8">
          <div className="text-center">
            <h3 className="text-xl font-semibold text-gray-900 mb-4">
              ¿Necesitas Ayuda?
            </h3>
            <p className="text-gray-600 mb-6">
              Nuestro equipo está disponible 24/7 para asistirte
            </p>
            <div className="flex justify-center space-x-6">
              <div className="flex items-center text-gray-600">
                <Phone className="h-5 w-5 mr-2" />
                <span>+1 (555) 123-4567</span>
              </div>
              <div className="flex items-center text-gray-600">
                <MessageSquare className="h-5 w-5 mr-2" />
                <span>WhatsApp: +1 (555) 123-4567</span>
              </div>
            </div>
          </div>
        </section>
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

export default PlataformaHuespedes
