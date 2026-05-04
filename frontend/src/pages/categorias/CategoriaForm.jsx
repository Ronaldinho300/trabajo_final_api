import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getCategoriaById, createCategoria, updateCategoria } from '../../services/categoriaService';

export default function CategoriaForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [form, setForm] = useState({ nombre: '', descripcion: '' });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (id) {
      getCategoriaById(id).then(data => setForm({ nombre: data.nombre, descripcion: data.descripcion || '' }));
    }
  }, [id]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (id) await updateCategoria(id, form);
      else await createCategoria(form);
      navigate('/categorias');
    } catch (error) {
      alert(error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto p-6">
      <h1 className="text-2xl font-bold mb-4">{id ? 'Editar Categoría' : 'Nueva Categoría'}</h1>
      <form onSubmit={handleSubmit} className="space-y-3">
        <input name="nombre" value={form.nombre} onChange={e => setForm({...form, nombre: e.target.value})} placeholder="Nombre" className="w-full p-2 border rounded" required />
        <textarea name="descripcion" value={form.descripcion} onChange={e => setForm({...form, descripcion: e.target.value})} placeholder="Descripción" className="w-full p-2 border rounded" />
        <button type="submit" disabled={loading} className="bg-blue-600 text-white py-2 px-4 rounded w-full">{loading ? 'Guardando...' : 'Guardar'}</button>
      </form>
    </div>
  );
}