import api from './apiService'

export const authService = {
  async login(credenciales) {
    const response = await api.post('/auth/login', credenciales)
    return response.data
  },

  async verificarToken() {
    const response = await api.get('/auth/verificar-token')
    return response.data.usuario
  },

  async cambiarPassword(datosPassword) {
    const response = await api.put('/auth/cambiar-password', datosPassword)
    return response.data
  },

  async logout() {
    // El logout se maneja localmente removiendo el token
    return { mensaje: 'Sesión cerrada exitosamente' }
  }
}
