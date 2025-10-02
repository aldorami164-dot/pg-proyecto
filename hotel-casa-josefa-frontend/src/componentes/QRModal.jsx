import { useState, useEffect } from 'react'
import { X, Download, QrCode } from 'lucide-react'

const QRModal = ({ isOpen, onClose, habitacionId, numeroHabitacion }) => {
  const [qrData, setQrData] = useState(null)
  const [cargando, setCargando] = useState(false)

  useEffect(() => {
    if (isOpen && habitacionId) {
      generarQR()
    }
  }, [isOpen, habitacionId])

  const generarQR = async () => {
    try {
      setCargando(true)
      // Simular generación de QR - en producción esto vendría del backend
      const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=${window.location.origin}/huespedes?habitacion=${habitacionId}`
      setQrData(qrUrl)
    } catch (error) {
      console.error('Error generando QR:', error)
    } finally {
      setCargando(false)
    }
  }

  const descargarQR = () => {
    if (qrData) {
      const link = document.createElement('a')
      link.href = qrData
      link.download = `qr-habitacion-${numeroHabitacion}.png`
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
    }
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-xl shadow-xl max-w-md w-full">
        <div className="p-6 border-b border-gray-200">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-semibold text-gray-900">
              Código QR - Habitación {numeroHabitacion}
            </h2>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600"
            >
              <X className="h-6 w-6" />
            </button>
          </div>
        </div>

        <div className="p-6 text-center">
          {cargando ? (
            <div className="flex flex-col items-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mb-4"></div>
              <p className="text-gray-600">Generando código QR...</p>
            </div>
          ) : qrData ? (
            <div className="space-y-4">
              <div className="bg-gray-50 p-4 rounded-lg">
                <img
                  src={qrData}
                  alt={`QR Code para habitación ${numeroHabitacion}`}
                  className="mx-auto"
                />
              </div>
              
              <div className="text-sm text-gray-600">
                <p>Los huéspedes pueden escanear este código para acceder a:</p>
                <ul className="mt-2 space-y-1">
                  <li>• Guía turística</li>
                  <li>• Servicios del hotel</li>
                  <li>• Formulario de retroalimentación</li>
                </ul>
              </div>

              <div className="flex space-x-3">
                <button
                  onClick={descargarQR}
                  className="flex-1 btn-primary flex items-center justify-center"
                >
                  <Download className="h-4 w-4 mr-2" />
                  Descargar QR
                </button>
                <button
                  onClick={() => window.print()}
                  className="flex-1 btn-secondary flex items-center justify-center"
                >
                  <QrCode className="h-4 w-4 mr-2" />
                  Imprimir
                </button>
              </div>
            </div>
          ) : (
            <div className="text-center">
              <QrCode className="h-16 w-16 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500">Error al generar código QR</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default QRModal
