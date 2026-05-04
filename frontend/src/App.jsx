import { BrowserRouter, Routes, Route, Navigate, Outlet } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { useAuth } from './hooks/useAuth';
import Navbar from './components/Navbar';
import { PrivateRoute } from './components/PrivateRoute';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import ProductosLista from './pages/productos/ProductosLista';
import ProductoForm from './pages/productos/ProductoForm';
import UsuariosLista from './pages/usuarios/UsuariosLista';
import UsuarioForm from './pages/usuarios/UsuarioForm';
import VentasLista from './pages/ventas/VentasLista';
import VentaForm from './pages/ventas/VentaForm';
import AlertasLista from './pages/alertas/AlertasLista';
import CategoriasLista from './pages/categorias/CategoriasLista';
import CategoriaForm from './pages/categorias/CategoriaForm';
import DesbloquearCuenta from './pages/DesbloquearCuenta';

function Layout() {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" />;
  return (
    <>
      <Navbar />
      <div className="container mx-auto">
        <Outlet />
      </div>
    </>
  );
}

function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/desbloquear" element={<DesbloquearCuenta />} />
      
      <Route element={<Layout />}>
        <Route path="/dashboard" element={<PrivateRoute><Dashboard /></PrivateRoute>} />
        
        <Route path="/productos" element={<PrivateRoute requiredPermiso={{ modulo: 'inventario', accion: 'ver' }}><ProductosLista /></PrivateRoute>} />
        <Route path="/productos/nuevo" element={<PrivateRoute requiredPermiso={{ modulo: 'inventario', accion: 'crear' }}><ProductoForm /></PrivateRoute>} />
        <Route path="/productos/editar/:id" element={<PrivateRoute requiredPermiso={{ modulo: 'inventario', accion: 'editar' }}><ProductoForm /></PrivateRoute>} />
        
        <Route path="/ventas" element={<PrivateRoute requiredPermiso={{ modulo: 'ventas', accion: 'ver' }}><VentasLista /></PrivateRoute>} />
        <Route path="/ventas/nueva" element={<PrivateRoute requiredPermiso={{ modulo: 'ventas', accion: 'crear' }}><VentaForm /></PrivateRoute>} />
        
        <Route path="/alertas" element={<PrivateRoute requiredPermiso={{ modulo: 'alertas', accion: 'ver' }}><AlertasLista /></PrivateRoute>} />
        
        <Route path="/categorias" element={<PrivateRoute requiredPermiso={{ modulo: 'categorias', accion: 'ver' }}><CategoriasLista /></PrivateRoute>} />
        <Route path="/categorias/nueva" element={<PrivateRoute requiredPermiso={{ modulo: 'categorias', accion: 'crear' }}><CategoriaForm /></PrivateRoute>} />
        <Route path="/categorias/editar/:id" element={<PrivateRoute requiredPermiso={{ modulo: 'categorias', accion: 'editar' }}><CategoriaForm /></PrivateRoute>} />
        
        <Route path="/usuarios" element={<PrivateRoute requiredPermiso={{ modulo: 'usuarios', accion: 'ver' }}><UsuariosLista /></PrivateRoute>} />
        <Route path="/usuarios/nuevo" element={<PrivateRoute requiredPermiso={{ modulo: 'usuarios', accion: 'crear' }}><UsuarioForm /></PrivateRoute>} />
        
        <Route path="/" element={<Navigate to="/dashboard" />} />
      </Route>
    </Routes>
  );
}

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;