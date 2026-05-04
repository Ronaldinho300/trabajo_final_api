import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getCategorias, deleteCategoria } from '../../services/categoriaService';
import { useAuth } from '../../hooks/useAuth';
import { Edit, Trash2, Plus } from 'lucide-react';

export default function CategoriasLista() {
  const [categorias, setCategorias] = useState([]);
  const { tienePermiso } = useAuth();

  useEffect(() => {
    cargarCategorias();
  }, []);

  const cargarCategorias = async () => {
    const data = await getCategorias();
    setCategorias(data);
  };

  const handleDelete = async (id) => {
    if (window.confirm('¿Eliminar esta categoría? Los productos asociados quedarán sin categoría.')) {
      await deleteCategoria(id);
      cargarCategorias();
    }
  };

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-4">
        <h1 className="text-2xl font-bold">Categorías</h1>
        {tienePermiso('categorias', 'crear') && (
          <Link to="/categorias/nueva" className="bg-green-600 text-white px-3 py-2 rounded flex items-center space-x-1">
            <Plus className="w-4 h-4" />
            <span>Nueva Categoría</span>
          </Link>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {categorias.map(c => (
          <div key={c.id} className="border rounded p-4 shadow-sm flex justify-between items-center">
            <div>
              <h3 className="font-bold">{c.nombre}</h3>
              <p className="text-sm text-gray-600">{c.descripcion}</p>
            </div>
            <div className="space-x-2">
              {tienePermiso('categorias', 'editar') && (
                <Link to={`/categorias/editar/${c.id}`} className="text-blue-600 inline-flex"><Edit className="w-4 h-4" /></Link>
              )}
              {tienePermiso('categorias', 'eliminar') && (
                <button onClick={() => handleDelete(c.id)} className="text-red-600 inline-flex"><Trash2 className="w-4 h-4" /></button>
              )}
            </div>
          </div>
        ))}
        {categorias.length === 0 && <div className="col-span-full text-center py-8">No hay categorías</div>}
      </div>
    </div>
  );
}