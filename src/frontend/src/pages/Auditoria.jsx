import { useEffect, useState } from 'react';
import { auditoriaApi } from '../api/services.js';
import { msgError } from '../api/http.js';
import { useData } from '../context/DataContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { Tarjeta, TD, TH, Vacio } from '../components/ui.jsx';
import { fdt } from '../utils/format.js';

const ESTADO = {
  Verificado: 'bg-emerald-100 text-emerald-700',
  Aprobado: 'bg-emerald-100 text-emerald-700',
  Anulado: 'bg-rose-100 text-rose-700',
  Rechazado: 'bg-rose-100 text-rose-700',
  Consulta: 'bg-slate-100 text-slate-600',
};

export default function Auditoria() {
  const toast = useToast();
  const { version } = useData();
  const [logs, setLogs] = useState([]);

  useEffect(() => {
    auditoriaApi.listar().then(setLogs).catch((e) => toast(msgError(e), 'error'));
  }, [version, toast]);

  return (
    <>
      <Tarjeta className="p-6">
        <div className="flex items-center gap-2">
          <h3 className="text-base font-bold text-slate-800">Bitácora de auditoría</h3>
          <span className="bg-emerald-100 text-emerald-800 text-[10px] font-bold px-2 py-0.5 rounded">Registros inmutables</span>
        </div>
        <p className="text-xs text-slate-500 mt-1">Registra altas, anulaciones y consultas. La base de datos impide modificar o eliminar estos registros.</p>
      </Tarjeta>
      <Tarjeta className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs md:text-sm">
            <thead className="bg-slate-50 text-slate-600 font-semibold border-b border-slate-200 text-[11px]">
              <tr>{['Fecha y hora', 'Usuario', 'Rol', 'Acción realizada', 'Detalle / cliente afectado', 'Terminal'].map((h) => <th key={h} className={TH}>{h}</th>)}<th className={`${TH} text-center`}>Estado</th></tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {logs.map((l) => (
                <tr key={l.id} className="hover:bg-slate-50">
                  <td className={`${TD} text-slate-500 font-mono`}>{fdt(l.fecha)}</td>
                  <td className={`${TD} font-bold text-slate-800`}>{l.usuario}</td>
                  <td className={TD}>{l.rol}</td>
                  <td className={`${TD} font-bold font-mono ${l.accion === 'ANULAR_ABONO' ? 'text-rose-600' : 'text-slate-800'}`}>{l.accion}</td>
                  <td className={`${TD} text-slate-700`}>{l.detalle}</td>
                  <td className={`${TD} text-slate-400 font-mono`}>{l.ip}</td>
                  <td className={`${TD} text-center`}><span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${ESTADO[l.estado] || ESTADO.Consulta}`}>{l.estado}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
          {logs.length === 0 && <Vacio texto="Aún no hay operaciones registradas." />}
        </div>
      </Tarjeta>
    </>
  );
}
