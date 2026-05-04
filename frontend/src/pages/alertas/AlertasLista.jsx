import { useEffect, useState } from 'react';
import { getAlertas, generarAlertas, marcarLeida, marcarTodasLeidas, eliminarAlerta } from '../../services/alertaService';
import { useAuth } from '../../hooks/useAuth';
import { Check, Trash2, RefreshCw, Eye } from 'lucide-react';

export default function AlertasLista() {
  const [alertas, setAlertas] = useState([]);
  const [soloNoLeidas, setSoloNoLeidas] = useState(false);
  const { tienePermiso } = useAuth();

  useEffect(() => {
    cargarAlertas();
  }, [soloNoLeidas]);

  const cargarAlertas = async () => {
    const data = await getAlertas(soloNoLeidas);
    setAlertas(data);
  };

  const handleGenerar = async () => {
    await generarAlertas();
    cargarAlertas();
  };

  const handleMarcarLeida = async (id) => {
    await marcarLeida(id);
    cargarAlertas();
  };

  const handleMarcarTodas = async () => {
    await marcarTodasLeidas();
    cargarAlertas();
  };

  const handleEliminar = async (id) => {
    if (window.confirm('¿Eliminar esta alerta?')) {
      await eliminarAlerta(id);
      cargarAlertas();
    }
  };

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-4">
        <h1 className="text-2xl font-bold">Alertas</h1>
        <div className="space-x-2">
          <button onClick={() => setSoloNoLeidas(!soloNoLeidas)} className={`px-3 py-1 rounded ${soloNoLeidas ? 'bg-blue-600 text-white' : 'bg-gray-200'}`}>
            {soloNoLeidas ? 'Mostrar todas' : 'Solo no leídas'}
          </button>
          {tienePermiso('alertas', 'generar') && (
            <button onClick={handleGenerar} className="bg-yellow-500 text-white px-3 py-1 rounded inline-flex items-center space-x-1">
              <RefreshCw className="w-4 h-4" /> <span>Generar alertas</span>
            </button>
          )}
          {tienePermiso('alertas', 'marcar_leidas') && (
            <button onClick={handleMarcarTodas} className="bg-green-600 text-white px-3 py-1 rounded inline-flex items-center space-x-1">
              <Check className="w-4 h-4" /> <span>Marcar todas leídas</span>
            </button>
          )}
        </div>
      </div>

      <div className="space-y-3">
        {alertas.map(a => (
          <div key={a.id} className={`border rounded p-4 flex justify-between items-center ${!a.leida ? 'bg-yellow-50 border-yellow-300' : 'bg-white'}`}>
            <div>
              <p className="font-semibold">{a.tipo}</p>
              <p>{a.mensaje}</p>
              <small className="text-gray-500">{new Date(a.created_at).toLocaleString()}</small>
            </div>
            <div className="space-x-2 flex">
              {tienePermiso('alertas', 'marcar_leidas') && !a.leida && (
                <button onClick={() => handleMarcarLeida(a.id)} className="text-green-600"><Check className="w-5 h-5" /></button>
              )}
              {tienePermiso('alertas', 'eliminar') && (
                <button onClick={() => handleEliminar(a.id)} className="text-red-600"><Trash2 className="w-5 h-5" /></button>
              )}
            </div>
          </div>
        ))}
        {alertas.length === 0 && <div className="text-center py-8 text-gray-500">No hay alertas</div>}
      </div>
    </div>
  );
}