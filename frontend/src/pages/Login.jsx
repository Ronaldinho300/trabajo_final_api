import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { login, solicitarRecuperacion } from '../services/authService';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [mensaje, setMensaje] = useState('');
  const [cargando, setCargando] = useState(false);
  const [mostrarRecuperacion, setMostrarRecuperacion] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setMensaje('');
    setCargando(true);
    try {
      await login(email, password);
      navigate('/dashboard');
    } catch (err) {
      // Si el error indica cuenta bloqueada
      if (err.message.toLowerCase().includes('bloqueada')) {
        setError('❌ Cuenta bloqueada por múltiples intentos fallidos.');
        setMostrarRecuperacion(true);
      } else {
        setError(err.message);
      }
    } finally {
      setCargando(false);
    }
  };

  const handleSolicitarToken = async () => {
    if (!email) {
      setError('Ingrese su correo para solicitar el token');
      return;
    }
    setCargando(true);
    try {
      await solicitarRecuperacion(email);
      setMensaje('✅ Se ha enviado un token de recuperación a su correo. Use la página "Desbloquear cuenta".');
      setMostrarRecuperacion(false);
    } catch (err) {
      setError(err.message);
    } finally {
      setCargando(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
      <div className="card w-full max-w-md mx-auto p-6">
        <h2 className="text-2xl font-bold text-center text-gray-800 mb-6">Iniciar Sesión</h2>

        {error && <div className="bg-red-50 text-red-700 p-3 rounded-lg mb-4 text-sm">{error}</div>}
        {mensaje && <div className="bg-green-50 text-green-700 p-3 rounded-lg mb-4 text-sm">{mensaje}</div>}

        <form onSubmit={handleSubmit}>
          <input
            type="email"
            placeholder="Correo electrónico"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="input-field mb-4"
            required
          />
          <input
            type="password"
            placeholder="Contraseña"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="input-field mb-4"
            required
          />
          <button type="submit" disabled={cargando} className="btn-primary w-full">
            {cargando ? 'Ingresando...' : 'Ingresar'}
          </button>
        </form>

        {mostrarRecuperacion && (
          <div className="mt-4 p-3 bg-yellow-50 rounded-lg">
            <p className="text-sm text-yellow-800 mb-2">
              Para desbloquear su cuenta, solicite un token de recuperación.
            </p>
            <button onClick={handleSolicitarToken} className="btn-secondary w-full text-sm">
              Solicitar token
            </button>
          </div>
        )}

        <div className="mt-4 text-center">
          <Link to="/desbloquear" className="text-sm text-primary-600 hover:underline">
            ¿Cuenta bloqueada? Desbloquear aquí
          </Link>
        </div>
      </div>
    </div>
  );
}