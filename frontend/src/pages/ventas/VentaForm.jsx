import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { createVenta } from '../../services/ventaService';
import { getProductos } from '../../services/productoService';

export default function VentaForm() {
  const navigate = useNavigate();
  const [productos, setProductos] = useState([]);
  const [form, setForm] = useState({
    cliente_nombre: '',
    cliente_documento: '',
    descuento: 0,
    metodo_pago: 'efectivo',
    productos: []  // { producto_id, cantidad }
  });
  const [productoSeleccionado, setProductoSeleccionado] = useState('');
  const [cantidad, setCantidad] = useState(1);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    getProductos().then(setProductos);
  }, []);

  const agregarProducto = () => {
    if (!productoSeleccionado || cantidad <= 0) return;
    const producto = productos.find(p => p.id == productoSeleccionado);
    if (!producto) return;
    const existe = form.productos.find(item => item.producto_id == productoSeleccionado);
    if (existe) {
      setForm({
        ...form,
        productos: form.productos.map(item =>
          item.producto_id == productoSeleccionado ? { ...item, cantidad: item.cantidad + cantidad } : item
        )
      });
    } else {
      setForm({
        ...form,
        productos: [...form.productos, { producto_id: producto.id, cantidad, precio: producto.precio_venta }]
      });
    }
    setProductoSeleccionado('');
    setCantidad(1);
  };

  const eliminarProducto = (index) => {
    const nuevos = [...form.productos];
    nuevos.splice(index, 1);
    setForm({ ...form, productos: nuevos });
  };

  const calcularTotal = () => {
    const subtotal = form.productos.reduce((sum, item) => sum + (item.precio * item.cantidad), 0);
    return subtotal - (form.descuento || 0);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.productos.length === 0) {
      alert('Debe agregar al menos un producto');
      return;
    }
    setLoading(true);
    try {
      const payload = {
        productos: form.productos.map(p => ({ producto_id: p.producto_id, cantidad: p.cantidad })),
        cliente_nombre: form.cliente_nombre,
        cliente_documento: form.cliente_documento,
        descuento: form.descuento,
        metodo_pago: form.metodo_pago
      };
      await createVenta(payload);
      navigate('/ventas');
    } catch (error) {
      alert(error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-6">
      <h1 className="text-2xl font-bold mb-4">Nueva Venta</h1>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <input name="cliente_nombre" value={form.cliente_nombre} onChange={e => setForm({...form, cliente_nombre: e.target.value})} placeholder="Nombre del cliente" className="p-2 border rounded" />
          <input name="cliente_documento" value={form.cliente_documento} onChange={e => setForm({...form, cliente_documento: e.target.value})} placeholder="Documento (opcional)" className="p-2 border rounded" />
        </div>
        <div className="grid grid-cols-3 gap-2">
          <select value={productoSeleccionado} onChange={e => setProductoSeleccionado(e.target.value)} className="p-2 border rounded">
            <option value="">Seleccionar producto</option>
            {productos.map(p => <option key={p.id} value={p.id}>{p.nombre} - S/ {p.precio_venta}</option>)}
          </select>
          <input type="number" min="1" value={cantidad} onChange={e => setCantidad(parseInt(e.target.value))} className="p-2 border rounded" />
          <button type="button" onClick={agregarProducto} className="bg-blue-500 text-white rounded">Agregar</button>
        </div>

        <table className="w-full border">
          <thead className="bg-gray-100"><tr><th>Producto</th><th>Cantidad</th><th>Precio</th><th>Subtotal</th><th></th></tr></thead>
          <tbody>
            {form.productos.map((item, idx) => {
              const prod = productos.find(p => p.id == item.producto_id);
              return (
                <tr key={idx}>
                  <td className="p-2 border">{prod?.nombre}</td>
                  <td className="p-2 border">{item.cantidad}</td>
                  <td className="p-2 border">S/ {item.precio}</td>
                  <td className="p-2 border">S/ {item.precio * item.cantidad}</td>
                  <td className="p-2 border"><button type="button" onClick={() => eliminarProducto(idx)} className="text-red-600">X</button></td>
                </tr>
              );
            })}
          </tbody>
        </table>

        <div className="flex justify-end items-center space-x-4">
          <label>Descuento: S/ <input type="number" step="0.01" value={form.descuento} onChange={e => setForm({...form, descuento: parseFloat(e.target.value)})} className="p-1 border rounded w-24" /></label>
          <label>Método de pago:
            <select value={form.metodo_pago} onChange={e => setForm({...form, metodo_pago: e.target.value})} className="ml-2 p-1 border rounded">
              <option>efectivo</option><option>tarjeta</option><option>transferencia</option>
            </select>
          </label>
          <span className="text-xl font-bold">Total: S/ {calcularTotal().toFixed(2)}</span>
          <button type="submit" disabled={loading} className="bg-green-600 text-white px-4 py-2 rounded">Registrar Venta</button>
        </div>
      </form>
    </div>
  );
}