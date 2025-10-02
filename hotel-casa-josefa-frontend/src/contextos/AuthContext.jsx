import { createContext, useContext, useState, useEffect } from 'react'
import { authService } from '../servicios/authService'

const AuthContext = createContext()

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth debe ser usado dentro de AuthProvider')
  }
  return context
}

export const AuthProvider = ({ children }) => {
  const [usuario, setUsuario] = useState(null)
  const [cargando, setCargando] = useState(true)
  const [token, setToken] = useState(localStorage.getItem('token'))

  useEffect(() => {
    const verificarSesion = async () => {
      if (token) {
        try {
          const usuarioData = await authService.verificarToken()
          setUsuario(usuarioData)
        } catch (error) {
          console.error('Error verificando token:', error)
          localStorage.removeItem('token')
          setToken(null)
        }
      }
      setCargando(false)
    }

    verificarSesion()
  }, [token])

  const login = async (credenciales) => {
    try {
      const response = await authService.login(credenciales)
      const { token: newToken, usuario: usuarioData } = response
      
      localStorage.setItem('token', newToken)
      setToken(newToken)
      setUsuario(usuarioData)
      
      return { exito: true }
    } catch (error) {
      console.error('Error en login:', error)
      return { 
        exito: false, 
        mensaje: error.response?.data?.mensaje || 'Error al iniciar sesión' 
      }
    }
  }

  const logout = () => {
    localStorage.removeItem('token')
    setToken(null)
    setUsuario(null)
  }

  const cambiarPassword = async (datosPassword) => {
    try {
      await authService.cambiarPassword(datosPassword)
      return { exito: true }
    } catch (error) {
      console.error('Error cambiando password:', error)
      return { 
        exito: false, 
        mensaje: error.response?.data?.mensaje || 'Error al cambiar contraseña' 
      }
    }
  }

  const value = {
    usuario,
    token,
    cargando,
    login,
    logout,
    cambiarPassword,
    estaAutenticado: !!usuario
  }

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}
