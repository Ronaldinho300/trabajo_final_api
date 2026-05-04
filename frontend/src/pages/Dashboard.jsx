import { useAuth } from '../hooks/useAuth';
import { TrendingUp, Package, ShoppingCart, AlertTriangle } from 'lucide-react';

export default function Dashboard() {
  const { user, tienePermiso } = useAuth();

  // Aquí puedes conectar con servicios reales para obtener datos
  const stats = {
    ventasHoy: 1250,
    stockBajo: 8,
    ventasMes: 28400,
    alertasPendientes: 3
  };

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold text-gray-800 mb-2">Dashboard</h1>
      <p className="text-gray-500 mb-6">Bienvenido, {user?.nombre} ({user?.rol})</p>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
        {tienePermiso('ventas', 'ver') && (
          <div className="card p-4 flex items-center space-x-4">
            <div className="bg-primary-100 p-3 rounded-full">
              <TrendingUp className="w-6 h-6 text-primary-600" />
            </div>
            <div>
              <p className="text-gray-500 text-sm">Ventas hoy</p>
              <p className="text-2xl font-bold text-gray-800">S/ {stats.ventasHoy}</p>
            </div>
          </div>
        )}

        {tienePermiso('inventario', 'ver') && (
          <div className="card p-4 flex items-center space-x-4">
            <div className="bg-yellow-100 p-3 rounded-full">
              <Package className="w-6 h-6 text-yellow-600" />
            </div>
            <div>
              <p className="text-gray-500 text-sm">Stock bajo</p>
              <p className="text-2xl font-bold text-gray-800">{stats.stockBajo} productos</p>
            </div>
          </div>
        )}

        {tienePermiso('ventas', 'ver') && (
          <div className="card p-4 flex items-center space-x-4">
            <div className="bg-green-100 p-3 rounded-full">
              <ShoppingCart className="w-6 h-6 text-green-600" />
            </div>
            <div>
              <p className="text-gray-500 text-sm">Ventas del mes</p>
              <p className="text-2xl font-bold text-gray-800">S/ {stats.ventasMes}</p>
            </div>
          </div>
        )}

        {tienePermiso('alertas', 'ver') && (
          <div className="card p-4 flex items-center space-x-4">
            <div className="bg-red-100 p-3 rounded-full">
              <AlertTriangle className="w-6 h-6 text-red-600" />
            </div>
            <div>
              <p className="text-gray-500 text-sm">Alertas pendientes</p>
              <p className="text-2xl font-bold text-gray-800">{stats.alertasPendientes}</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}