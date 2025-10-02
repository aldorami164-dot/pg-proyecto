import api from './apiService'

export const tiposHabitacionService = {
  async obtenerTodas() {
    const response = await api.get('/tipos-habitacion')
    // normaliza datos desde backend
    return response.data.tipos_habitacion || []
  },

  async obtenerPorId(id) {
    const response = await api.get(`/tipos-habitacion/${id}`)
    return response.data
  },

  async crear(datos) {
    const response = await api.post('/tipos-habitacion', datos)
    return response.data
  },

  async actualizar(id, datos) {
    const response = await api.put(`/tipos-habitacion/${id}`, datos)
    return response.data
  },

  async activar(id) {
    const response = await api.patch(`/tipos-habitacion/${id}/activar`)
    return response.data
  },

  async desactivar(id) {
    const response = await api.patch(`/tipos-habitacion/${id}/desactivar`)
    return response.data
  }
}
