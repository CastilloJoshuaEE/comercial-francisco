import { useEffect, useState } from 'react';
import { Bell } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { notificacionesApi } from '../api/services.js';
import { useData } from '../context/DataContext.jsx';
import { fd, money } from '../utils/format.js';

export default function Campana({ onCantidad }) {
  const { version } = useData();
  const nav = useNavigate();
  const [alertas, setAlertas] = useState([]);
  const [abierto, setAbierto] = useState(false);

  useEffect(() => {
    notificacionesApi.alertas().then((a) => { setAlertas(a); onCantidad(a.length); }).catch(() => {});
  }, [version, onCantidad]);

  return (
    <div className="relative">
      <button onClick={() => setAbierto((v) => !v)} className="p-2 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg relative" aria-label="Alertas de vencimiento">
        <Bell className="w-5 h-5" />
        {alertas.length > 0 && <span className="absolute top-1.5 right-1.5 w-2.5 h-2.5 bg-rose-500 rounded-full ring-2 ring-white" />}
      </button>
      {abierto && (
        <div className="absolute right-0 mt-2 w-80 bg-white rounded-xl shadow-xl border border-slate-200 py-3 z-50">
          <div className="px-4 pb-2 border-b border-slate-100 flex items-center justify-between">
            <h4 className="text-xs font-bold text-slate-700">Alertas de vencimiento</h4>
            <span className="text-[10px] bg-rose-100 text-rose-700 font-bold px-1.5 py-0.5 rounded">{alertas.length} activas</span>
          </div>
          <div className="divide-y divide-slate-100 text-xs max-h-72 overflow-y-auto">
            {alertas.length === 0 && <p className="p-3 text-slate-400">No existen clientes con saldo pendiente para notificar.</p>}
            {alertas.map((a) => (
              <div key={a.clienteId} className="p-3 hover:bg-slate-50 flex gap-2">
                <span className={`w-2 h-2 mt-1.5 rounded-full shrink-0 ${a.dias < 0 ? 'bg-rose-500' : 'bg-amber-500'}`} />
                <div>
                  <p className="font-semibold text-slate-800">{a.nombre}</p>
                  <p className={a.dias < 0 ? 'text-rose-600' : 'text-amber-600'}>
                    {a.dias < 0 ? `Corte vencido el ${fd(a.fechaCorte)}` : a.dias === 0 ? 'Corte hoy' : `Corte en ${a.dias} días (${fd(a.fechaCorte)})`}. Saldo {money(a.saldo)}
                  </p>
                </div>
              </div>
            ))}
          </div>
          <button onClick={() => { setAbierto(false); nav('/cortes'); }} className="w-full text-left px-4 pt-2 text-xs font-bold text-emerald-700 hover:underline">Ver todas las alertas</button>
        </div>
      )}
    </div>
  );
}
