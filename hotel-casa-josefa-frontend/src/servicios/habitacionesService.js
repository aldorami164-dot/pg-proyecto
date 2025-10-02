import api from './apiService'

export const habitacionesService = {
  // Adapter para normalizar datos desde backend
  _adapter(habitacion) {
    return {
      ...habitacion,
      tipo_habitacion: {
        nombre: habitacion.tipo_nombre,
        capacidad: habitacion.capacidad_maxima,
        precio_noche: habitacion.precio_base
      }
    }
  },

  async obtenerTodas(filtros = {}) {
    // Enviar tipo_habitacion_id en lugar de tipo
    const filtrosBackend = { ...filtros }
    if (filtros.tipo) {
      filtrosBackend.tipo_habitacion_id = filtros.tipo
      delete filtrosBackend.tipo
    }
    const response = await api.get('/habitaciones', { params: filtrosBackend })
    // normaliza datos desde backend
    const habitaciones = response.data.habitaciones?.map(this._adapter) || []
    return {
      ...response.data,
      habitaciones
    }
  },

  async obtenerOcupacion() {
    const response = await api.get('/habitaciones/ocupacion')
    return response.data
  },

  async obtenerPorId(id) {
    const response = await api.get(`/habitaciones/${id}`)
    return response.data
  },

  async crear(datos) {
    const response = await api.post('/habitaciones', datos)
    return response.data
  },

  async actualizar(id, datos) {
    const response = await api.put(`/habitaciones/${id}`, datos)
    return response.data
  },

  async cambiarEstado(id, estado) {
    const response = await api.patch(`/habitaciones/${id}/estado`, { estado })
    return response.data
  },

  async generarQR(id) {
    const response = await api.post(`/habitaciones/${id}/generar-qr`)
    return response.data
  },

  async activar(id) {
    const response = await api.patch(`/habitaciones/${id}/activar`)
    return response.data
  },

  async desactivar(id) {
    const response = await api.patch(`/habitaciones/${id}/desactivar`)
    return response.data
  }
}
