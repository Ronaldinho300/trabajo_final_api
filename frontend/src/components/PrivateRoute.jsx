import { Navigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

export const PrivateRoute = ({ children, requiredPermiso }) => {
  const { user, loading, tienePermiso } = useAuth();
  if (loading) return <div className="p-4">Cargando...</div>;
  if (!user) return <Navigate to="/login" />;
  if (requiredPermiso && !tienePermiso(requiredPermiso.modulo, requiredPermiso.accion)) {
    return <Navigate to="/dashboard" />;
  }
  return children;
};