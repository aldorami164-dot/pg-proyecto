import api from './apiService'

export const retroalimentacionService = {
  async crear(datos) {
    const response = await api.post('/retroalimentacion', datos)
    return response.data
  },

  async obtenerTodas(filtros = {}) {
    const response = await api.get('/retroalimentacion', { params: filtros })
    return response.data
  },

  async obtenerPorId(id) {
    const response = await api.get(`/retroalimentacion/${id}`)
    return response.data
  },

  async responder(id, respuesta) {
    const response = await api.patch(`/retroalimentacion/${id}/responder`, { respuesta })
    return response.data
  }
}
