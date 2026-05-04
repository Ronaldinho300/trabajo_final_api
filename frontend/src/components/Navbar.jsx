import { Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { Package, Users, LayoutDashboard, LogOut, ShoppingCart, Bell, Tags } from 'lucide-react';

export default function Navbar() {
  const { user, logout, tienePermiso } = useAuth();

  const menuItems = [
    { label: 'Dashboard', path: '/dashboard', icon: LayoutDashboard, permiso: null },
    { label: 'Productos', path: '/productos', icon: Package, permiso: { modulo: 'inventario', accion: 'ver' } },
    { label: 'Ventas', path: '/ventas', icon: ShoppingCart, permiso: { modulo: 'ventas', accion: 'ver' } },
    { label: 'Alertas', path: '/alertas', icon: Bell, permiso: { modulo: 'alertas', accion: 'ver' } },
    { label: 'Categorías', path: '/categorias', icon: Tags, permiso: { modulo: 'categorias', accion: 'ver' } },
    { label: 'Usuarios', path: '/usuarios', icon: Users, permiso: { modulo: 'usuarios', accion: 'ver' } }
  ];

  const filteredItems = menuItems.filter(item => {
    if (!item.permiso) return true;
    return tienePermiso(item.permiso.modulo, item.permiso.accion);
  });

  return (
    <nav className="bg-white shadow-soft border-b border-gray-200 sticky top-0 z-50">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex items-center space-x-8">
            <span className="text-primary-700 font-bold text-xl">Botica Nova Salud</span>
            <ul className="flex space-x-2">
              {filteredItems.map(item => (
                <li key={item.path}>
                  <Link
                    to={item.path}
                    className="flex items-center space-x-1 px-3 py-2 rounded-lg text-gray-700 hover:bg-gray-50 hover:text-primary-600 transition"
                  >
                    <item.icon className="w-4 h-4" />
                    <span>{item.label}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div className="flex items-center space-x-4">
            <span className="text-sm text-gray-600">{user?.nombre} ({user?.rol})</span>
            <button
              onClick={logout}
              className="flex items-center space-x-1 px-3 py-2 rounded-lg text-red-600 hover:bg-red-50 transition"
            >
              <LogOut className="w-4 h-4" />
              <span>Salir</span>
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
}