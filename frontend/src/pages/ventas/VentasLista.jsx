import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getVentas, anularVenta } from '../../services/ventaService';
import { useAuth } from '../../hooks/useAuth';
import { Eye, XCircle, Plus } from 'lucide-react';

export default function VentasLista() {
  const [ventas, setVentas] = useState([]);
  const { tienePermiso } = useAuth();

  useEffect(() => {
    cargarVentas();
  }, []);

  const cargarVentas = async () => {
    const data = await getVentas();
    setVentas(data);
  };

  const handleAnular = async (id) => {
    if (window.confirm('¿Anular esta venta? Esta acción no se puede deshacer.')) {
      await anularVenta(id);
      cargarVentas();
    }
  };

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-4">
        <h1 className="text-2xl font-bold">Ventas</h1>
        {tienePermiso('ventas', 'crear') && (
          <Link to="/ventas/nueva" className="bg-green-600 text-white px-3 py-2 rounded flex items-center space-x-1">
            <Plus className="w-4 h-4" />
            <span>Nueva Venta</span>
          </Link>
        )}
      </div>

      <div className="overflow-x-auto">
        <table className="min-w-full bg-white border">
          <thead className="bg-gray-100">
            <tr>
              <th className="py-2 px-4 border">Código</th>
              <th className="py-2 px-4 border">Fecha</th>
              <th className="py-2 px-4 border">Cliente</th>
              <th className="py-2 px-4 border">Total</th>
              <th className="py-2 px-4 border">Estado</th>
              <th className="py-2 px-4 border">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {ventas.map(v => (
              <tr key={v.id} className="hover:bg-gray-50">
                <td className="py-2 px-4 border">{v.codigo}</td>
                <td className="py-2 px-4 border">{new Date(v.fecha).toLocaleDateString()}</td>
                <td className="py-2 px-4 border">{v.cliente_nombre || '—'}</td>
                <td className="py-2 px-4 border">S/ {v.total}</td>
                <td className="py-2 px-4 border">
                  <span className={`px-2 py-1 rounded text-xs ${v.estado === 'completada' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                    {v.estado}
                  </span>
                </td>
                <td className="py-2 px-4 border space-x-2">
                  <Link to={`/ventas/${v.id}`} className="text-blue-600 inline-flex">
                    <Eye className="w-4 h-4" />
                  </Link>
                  {tienePermiso('ventas', 'anular') && v.estado === 'completada' && (
                    <button onClick={() => handleAnular(v.id)} className="text-red-600 inline-flex">
                      <XCircle className="w-4 h-4" />
                    </button>
                  )}
                </td>
              </tr>
            ))}
            {ventas.length === 0 && (
              <tr><td colSpan="6" className="text-center py-4">No hay ventas registradas</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}