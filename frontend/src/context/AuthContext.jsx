import { createContext, useState, useEffect } from 'react';
import { getCurrentUser, getPermisos, logout as logoutService } from '../services/authService';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [permisos, setPermisos] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const userData = getCurrentUser();
    const permisosData = getPermisos();
    setUser(userData);
    setPermisos(permisosData);
    setLoading(false);
  }, []);

  const logout = () => {
    logoutService();
    setUser(null);
    setPermisos([]);
  };

  const tienePermiso = (modulo, accion) => {
    if (user?.rol === 'admin') return true; // admin tiene todo
    return permisos.some(p => p.modulo === modulo && p.accion === accion && p.permitido === true);
  };

  return (
    <AuthContext.Provider value={{ user, permisos, loading, logout, tienePermiso }}>
      {children}
    </AuthContext.Provider>
  );
};