import api from './apiService'

export const reservasService = {
  async obtenerTodas(filtros = {}) {
    // Solo usar filtros reales
    const filtrosBackend = {}
    if (filtros.estado_id) filtrosBackend.estado_id = filtros.estado_id
    if (filtros.fecha_desde) filtrosBackend.fecha_desde = filtros.fecha_desde
    if (filtros.fecha_hasta) filtrosBackend.fecha_hasta = filtros.fecha_hasta
    if (filtros.habitacion_id) filtrosBackend.habitacion_id = filtros.habitacion_id
    if (filtros.huesped_id) filtrosBackend.huesped_id = filtros.huesped_id
    const response = await api.get('/reservas', { params: filtrosBackend })
    // normaliza datos desde backend
    const reservas = response.data.reservas?.map(r => ({
      ...r,
      huesped: { nombre: r.huesped_nombre },
      habitacion: { numero: r.habitacion_numero },
      estado_reserva: r.estado_reserva
    })) || []
    return {
      ...response.data,
      reservas
    }
  },

  async obtenerEstados() {
    const response = await api.get('/reservas/estados')
    return response.data
  },

  async obtenerPorFecha(fecha) {
    const response = await api.get('/reservas/por-fecha', { params: { fecha } })
    return response.data
  },

  async obtenerPorId(id) {
    const response = await api.get(`/reservas/${id}`)
    return response.data
  },

  async obtenerPorCodigo(codigo) {
    const response = await api.get(`/reservas/codigo/${codigo}`)
    return response.data
  },

  async crear(datos) {
    // Adaptar payload para notas_especiales
    const payload = { ...datos }
    if (datos.notas_especiales !== undefined) payload.notas_especiales = datos.notas_especiales
    const response = await api.post('/reservas', payload)
    return response.data
  },

  async actualizar(id, datos) {
    // Adaptar payload para notas_especiales
    const payload = { ...datos }
    if (datos.notas_especiales !== undefined) payload.notas_especiales = datos.notas_especiales
    const response = await api.put(`/reservas/${id}`, payload)
    return response.data
  },

  async cancelar(id) {
    const response = await api.patch(`/reservas/${id}/cancelar`)
    return response.data
  }
}
