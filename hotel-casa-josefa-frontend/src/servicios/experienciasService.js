import api from './apiService'

export const experienciasService = {
  async obtenerDestacadas() {
    const response = await api.get('/experiencias/destacadas')
    // normaliza datos desde backend
    return (response.data.experiencias_destacadas || []).map(e => ({
      titulo: e.titulo,
      categoria: e.categoria,
      precio: e.precio
    }))
  },

  async obtenerTodas(filtros = {}) {
    const response = await api.get('/experiencias', { params: filtros })
    return response.data
  },

  async obtenerPorId(id) {
    const response = await api.get(`/experiencias/${id}`)
    return response.data
  },

  async obtenerCategorias() {
    const response = await api.get('/experiencias/categorias')
    return response.data
  }
}
