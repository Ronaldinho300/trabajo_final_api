import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { desbloquearCuenta } from '../services/authService';

export default function DesbloquearCuenta() {
  const [token, setToken] = useState('');
  const [mensaje, setMensaje] = useState('');
  const [error, setError] = useState('');
  const [cargando, setCargando] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setCargando(true);
    setError('');
    setMensaje('');
    try {
      const result = await desbloquearCuenta(token);
      setMensaje(result.message || 'Cuenta desbloqueada exitosamente. Ahora puede iniciar sesión.');
      setTimeout(() => navigate('/login'), 2000);
    } catch (err) {
      setError(err.message);
    } finally {
      setCargando(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100">
      <form onSubmit={handleSubmit} className="bg-white p-6 rounded shadow-md w-96">
        <h2 className="text-2xl font-bold mb-4 text-center">Desbloquear cuenta</h2>
        {mensaje && <div className="bg-green-100 text-green-700 p-2 rounded mb-3">{mensaje}</div>}
        {error && <div className="bg-red-100 text-red-700 p-2 rounded mb-3">{error}</div>}
        <input
          type="text"
          placeholder="Token de recuperación"
          value={token}
          onChange={e => setToken(e.target.value)}
          className="w-full p-2 border rounded mb-4"
          required
        />
        <button
          type="submit"
          disabled={cargando}
          className="w-full bg-blue-600 text-white py-2 rounded hover:bg-blue-700"
        >
          {cargando ? 'Desbloqueando...' : 'Desbloquear cuenta'}
        </button>
        <div className="text-center mt-3">
          <button type="button" onClick={() => navigate('/login')} className="text-gray-500 underline">
            Volver al login
          </button>
        </div>
      </form>
    </div>
  );
}