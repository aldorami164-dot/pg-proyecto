import { useState, useEffect } from 'react';
import api from '../servicios/apiService';

// Página de gestión de huéspedes (listado de huéspedes reales)
export default function Usuarios() {
  const [huespedes, setHuespedes] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function fetchHuespedes() {
      setCargando(true);
      setError('');
      try {
        // GET /api/huespedes según controlador/modelo backend
        const res = await api.get('/huespedes');
        // Normalización: solo los campos existentes en el modelo huesped
        const huespedesNorm = Array.isArray(res.data)
          ? res.data.map(h => ({
              id: h.id,
              nombre: h.nombre,
              apellido: h.apellido,
              documento: h.documento,
              correo: h.correo,
              telefono: h.telefono
            }))
          : [];
        setHuespedes(huespedesNorm);
      } catch (err) {
        setError('Error al cargar huéspedes');
      } finally {
        setCargando(false);
      }
    }
    fetchHuespedes();
  }, []);

  return (
    <div className="p-6">
      <h2 className="text-2xl font-bold mb-4">Listado de Huéspedes</h2>
      {cargando ? (
        <div>Cargando huéspedes...</div>
      ) : error ? (
        <div className="text-red-500">{error}</div>
      ) : (
        <table className="min-w-full border">
          <thead>
            <tr>
              <th className="border px-2 py-1">ID</th>
              <th className="border px-2 py-1">Nombre</th>
              <th className="border px-2 py-1">Apellido</th>
              <th className="border px-2 py-1">Documento</th>
              <th className="border px-2 py-1">Correo</th>
              <th className="border px-2 py-1">Teléfono</th>
            </tr>
          </thead>
          <tbody>
            {huespedes.map(h => (
              <tr key={h.id}>
                <td className="border px-2 py-1">{h.id}</td>
                <td className="border px-2 py-1">{h.nombre}</td>
                <td className="border px-2 py-1">{h.apellido}</td>
                <td className="border px-2 py-1">{h.documento}</td>
                <td className="border px-2 py-1">{h.correo}</td>
                <td className="border px-2 py-1">{h.telefono}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}