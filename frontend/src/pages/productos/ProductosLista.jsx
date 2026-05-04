import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getProductos, deleteProducto } from '../../services/productoService';
import { useAuth } from '../../hooks/useAuth';
import { Edit, Trash2, Plus } from 'lucide-react';

export default function ProductosLista() {
  const [productos, setProductos] = useState([]);
  const { tienePermiso } = useAuth();

  useEffect(() => {
    cargarProductos();
  }, []);

  const cargarProductos = async () => {
    const data = await getProductos();
    setProductos(data);
  };

  const handleDelete = async (id) => {
    if (window.confirm('¿Eliminar este producto?')) {
      await deleteProducto(id);
      cargarProductos();
    }
  };

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-800">Productos</h1>
        {tienePermiso('inventario', 'crear') && (
          <Link to="/productos/nuevo" className="btn-primary flex items-center space-x-1">
            <Plus className="w-4 h-4" />
            <span>Nuevo Producto</span>
          </Link>
        )}
      </div>

      <div className="table-container">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Código</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Nombre</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Precio Venta</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Stock</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Acciones</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200 bg-white">
            {productos.map((p) => (
              <tr key={p.id} className="hover:bg-gray-50 transition">
                <td className="px-6 py-4 text-sm text-gray-800">{p.codigo}</td>
                <td className="px-6 py-4 text-sm text-gray-800">{p.nombre}</td>
                <td className="px-6 py-4 text-sm text-gray-800">S/ {p.precio_venta}</td>
                <td className="px-6 py-4 text-sm text-gray-800">{p.stock}</td>
                <td className="px-6 py-4 text-sm space-x-2">
                  {tienePermiso('inventario', 'editar') && (
                    <Link to={`/productos/editar/${p.id}`} className="text-primary-600 hover:text-primary-800 transition">
                      <Edit className="w-4 h-4 inline" />
                    </Link>
                  )}
                  {tienePermiso('inventario', 'eliminar') && (
                    <button onClick={() => handleDelete(p.id)} className="text-red-600 hover:text-red-800 transition">
                      <Trash2 className="w-4 h-4 inline" />
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {productos.length === 0 && (
          <div className="text-center py-8 text-gray-500">No hay productos registrados</div>
        )}
      </div>
    </div>
  );
}