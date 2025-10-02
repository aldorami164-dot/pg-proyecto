import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import { AuthProvider } from './contextos/AuthContext'
import Home from './paginas/Home'
import SeleccionRol from './paginas/SeleccionRol'
import Login from './paginas/Login'
import Dashboard from './paginas/Dashboard'
import PlataformaHuespedes from './paginas/PlataformaHuespedes'
import GestionHabitaciones from './paginas/GestionHabitaciones'
import GestionHuespedes from './paginas/GestionHuespedes'
import GestionReservas from './paginas/GestionReservas'
import CheckinCheckout from './paginas/CheckinCheckout'
import Reportes from './paginas/Reportes'
import Usuarios from './paginas/Usuarios'

function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="min-h-screen bg-gray-50">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/seleccion-rol" element={<SeleccionRol />} />
            <Route path="/login" element={<Login />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/huespedes" element={<PlataformaHuespedes />} />
            <Route path="/habitaciones" element={<GestionHabitaciones />} />
            <Route path="/huespedes-admin" element={<GestionHuespedes />} />
            <Route path="/reservas" element={<GestionReservas />} />
            <Route path="/checkin" element={<CheckinCheckout />} />
            <Route path="/reportes" element={<Reportes />} />
            <Route path="/usuarios" element={<Usuarios />} />
          </Routes>
        </div>
      </Router>
    </AuthProvider>
  )
}

export default App