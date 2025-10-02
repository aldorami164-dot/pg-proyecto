import api from './apiService'

export const huespedesService = {
  // Adapter para normalizar datos desde backend
  _adapter(huesped) {
    return {
      ...huesped,
      activo: true, // simula activo
      fecha_registro: huesped.creado_en // derivado de creado_en
    }
  },

  async obtenerTodas(filtros = {}) {
    // Solo usar busqueda, no documento
    const filtrosBackend = {}
    if (filtros.busqueda) filtrosBackend.busqueda = filtros.busqueda
    const response = await api.get('/huespedes', { params: filtrosBackend })
    // normaliza datos desde backend
    const huespedes = response.data.huespedes?.map(this._adapter) || []
    return {
      ...response.data,
      huespedes
    }
  },

  async obtenerPorId(id) {
    const response = await api.get(`/huespedes/${id}`)
    return response.data
  },

  async obtenerHistorial(id) {
    const response = await api.get(`/huespedes/${id}/historial`)
    return response.data
  },

  async buscarPorDocumento(documento) {
    const response = await api.get(`/huespedes/documento/${documento}`)
    return response.data
  },

  async crear(datos) {
    const response = await api.post('/huespedes', datos)
    return response.data
  },

  async actualizar(id, datos) {
    const response = await api.put(`/huespedes/${id}`, datos)
    return response.data
  },

  async eliminar(id) {
    const response = await api.delete(`/huespedes/${id}`)
    return response.data
  }
}
