import api from './apiService'

export const checkinService = {
  async obtenerPendientesCheckin() {
    const response = await api.get('/checkin/pendientes-checkin')
    // normaliza datos desde backend
    return (response.data.reservas_pendientes_checkin || []).map(r => ({
      ...r,
      huesped: { nombre: r.huesped_nombre },
      habitacion: { numero: r.habitacion_numero }
    }))
  },

  async obtenerPendientesCheckout() {
    const response = await api.get('/checkin/pendientes-checkout')
    // normaliza datos desde backend
    return (response.data.reservas_pendientes_checkout || []).map(r => ({
      ...r,
      huesped: { nombre: r.huesped_nombre },
      habitacion: { numero: r.habitacion_numero }
    }))
  },

  async obtenerHuespedesActivos() {
    const response = await api.get('/checkin/huespedes-activos')
    // normaliza datos desde backend
    return (response.data.huespedes_activos || []).map(h => ({
      ...h,
      habitacion: { numero: h.habitacion_numero }
    }))
  },

  async obtenerEstadisticas() {
    const response = await api.get('/checkin/estadisticas')
    return response.data
  },

  async obtenerResumenDia() {
    const response = await api.get('/checkin/resumen-dia')
    // normaliza datos desde backend
    const resumen = response.data.resumen || {}
    return {
      fecha: response.data.fecha,
      pendientes_checkin: (resumen.pendientes_checkin?.lista || []).map(r => ({
        ...r,
        huesped: { nombre: r.huesped_nombre },
        habitacion: { numero: r.habitacion_numero }
      })),
      pendientes_checkout: (resumen.pendientes_checkout?.lista || []).map(r => ({
        ...r,
        huesped: { nombre: r.huesped_nombre },
        habitacion: { numero: r.habitacion_numero }
      })),
      huespedes_activos: (resumen.huespedes_activos?.lista || []).map(h => ({
        ...h,
        habitacion: { numero: h.habitacion_numero }
      })),
      estadisticas: resumen.estadisticas || {}
    }
  },

  async realizarCheckin(id, datos) {
    const response = await api.post(`/checkin/${id}/checkin`, datos)
    return response.data
  },

  async realizarCheckout(id, datos) {
    const response = await api.post(`/checkin/${id}/checkout`, datos)
    return response.data
  }
}
