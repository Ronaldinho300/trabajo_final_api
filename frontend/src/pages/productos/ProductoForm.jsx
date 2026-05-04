import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getProductoById, createProducto, updateProducto } from '../../services/productoService';

export default function ProductoForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    codigo: '', nombre: '', descripcion: '', categoria_id: 1,
    precio_compra: 0, precio_venta: 0, stock: 0, stock_minimo: 10,
    unidad_medida: 'unidad', fecha_vencimiento: '', proveedor: ''
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (id) {
      getProductoById(id).then(data => setFormData(data));
    }
  }, [id]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (id) {
        await updateProducto(id, formData);
      } else {
        await createProducto(formData);
      }
      navigate('/productos');
    } catch (error) {
      alert(error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto p-6">
      <h1 className="text-2xl font-bold mb-4">{id ? 'Editar Producto' : 'Nuevo Producto'}</h1>
      <form onSubmit={handleSubmit} className="space-y-3">
        <input name="codigo" value={formData.codigo} onChange={handleChange} placeholder="Código" className="w-full p-2 border rounded" required />
        <input name="nombre" value={formData.nombre} onChange={handleChange} placeholder="Nombre" className="w-full p-2 border rounded" required />
        <textarea name="descripcion" value={formData.descripcion} onChange={handleChange} placeholder="Descripción" className="w-full p-2 border rounded" />
        <input name="precio_compra" type="number" step="0.01" value={formData.precio_compra} onChange={handleChange} placeholder="Precio compra" className="w-full p-2 border rounded" required />
        <input name="precio_venta" type="number" step="0.01" value={formData.precio_venta} onChange={handleChange} placeholder="Precio venta" className="w-full p-2 border rounded" required />
        <input name="stock" type="number" value={formData.stock} onChange={handleChange} placeholder="Stock" className="w-full p-2 border rounded" required />
        <input name="stock_minimo" type="number" value={formData.stock_minimo} onChange={handleChange} placeholder="Stock mínimo" className="w-full p-2 border rounded" />
        <input name="unidad_medida" value={formData.unidad_medida} onChange={handleChange} placeholder="Unidad medida" className="w-full p-2 border rounded" />
        <input name="fecha_vencimiento" type="date" value={formData.fecha_vencimiento} onChange={handleChange} className="w-full p-2 border rounded" />
        <input name="proveedor" value={formData.proveedor} onChange={handleChange} placeholder="Proveedor" className="w-full p-2 border rounded" />
        <button type="submit" disabled={loading} className="bg-blue-600 text-white py-2 px-4 rounded w-full">
          {loading ? 'Guardando...' : 'Guardar'}
        </button>
      </form>
    </div>
  );
}