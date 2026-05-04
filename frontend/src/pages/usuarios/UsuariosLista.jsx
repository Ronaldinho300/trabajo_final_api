import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getUsers } from '../../services/userService';
import { useAuth } from '../../hooks/useAuth';
import { Plus } from 'lucide-react';

export default function UsuariosLista() {
  const [usuarios, setUsuarios] = useState([]);
  const { user, tienePermiso } = useAuth();

  useEffect(() => {
    cargarUsuarios();
  }, []);

  const cargarUsuarios = async () => {
    const data = await getUsers();
    setUsuarios(data);
  };

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-800">Usuarios</h1>
        {tienePermiso('usuarios', 'crear') && (
          <Link to="/usuarios/nuevo" className="btn-primary flex items-center space-x-1">
            <Plus className="w-4 h-4" />
            <span>Nuevo Vendedor</span>
          </Link>
        )}
      </div>

      <div className="table-container">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Nombre</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Email</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Rol</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Estado</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200 bg-white">
            {usuarios.map((u) => (
              <tr key={u.id} className="hover:bg-gray-50 transition">
                <td className="px-6 py-4 text-sm text-gray-800">{u.nombre}</td>
                <td className="px-6 py-4 text-sm text-gray-800">{u.email}</td>
                <td className="px-6 py-4 text-sm">
                  <span className={`badge ${u.rol === 'admin' ? 'badge-danger' : 'badge-info'}`}>
                    {u.rol}
                  </span>
                </td>
                <td className="px-6 py-4 text-sm">
                  {u.activo ? (
                    <span className="badge badge-success">Activo</span>
                  ) : (
                    <span className="badge badge-danger">Inactivo</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}