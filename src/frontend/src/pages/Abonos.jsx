import { useEffect, useState } from 'react';
import { Printer } from 'lucide-react';
import { abonosApi } from '../api/services.js';
import { msgError } from '../api/http.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useData } from '../context/DataContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import AbonoModal from '../components/AbonoModal.jsx';
import ConfirmModal from '../components/ConfirmModal.jsx';
import ReciboModal from '../components/ReciboModal.jsx';
import { INPUT, TD, TH, Tarjeta, Vacio } from '../components/ui.jsx';
import { fdt, money } from '../utils/format.js';

export default function Abonos() {
  const toast = useToast();
  const { esAdmin } = useAuth();
  const { version, refrescar } = useData();
  const [datos, setDatos] = useState({ items: [], hoy: { total: 0 } });
  const [q, setQ] = useState('');
  const [nuevo, setNuevo] = useState(false);
  const [recibo, setRecibo] = useState(null);
  const [anular, setAnular] = useState(null);

  useEffect(() => {
    abonosApi.listar(q).then(setDatos).catch((e) => toast(msgError(e), 'error'));
  }, [version, q, toast]);

  const verComprobante = async (id) => {
    try { setRecibo(await abonosApi.comprobante(id)); } catch (e) { toast(msgError(e), 'error'); }
  };

  const confirmarAnulacion = async () => {
    const a = anular;
    setAnular(null);
    try {
      await abonosApi.anular(a.id);
      toast(`Abono ${a.codigo} anulado. Saldo recalculado.`);
      refrescar();
    } catch (e) { toast(msgError(e), 'error'); }
  };

  return (
    <>
      <Tarjeta className="p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h3 className="text-base font-bold text-slate-800">Libro diario de abonos y cobranzas</h3>
          <p className="text-xs text-slate-500 mt-1">Histórico completo de ingresos en caja con trazabilidad de operador.</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="text-xs bg-emerald-50 text-emerald-800 px-3 py-2 rounded-lg border border-emerald-200 font-medium">Abonos hoy: <span className="font-bold">{money(datos.hoy.total)}</span></div>
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar por cliente o comprobante..." className={`${INPUT} !w-64`} />
          <button onClick={() => setNuevo(true)} className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-semibold">Registrar abono</button>
        </div>
      </Tarjeta>

      <Tarjeta className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs md:text-sm">
            <thead className="bg-slate-50 text-slate-600 font-semibold border-b border-slate-200 text-[11px]">
              <tr>{['Comprobante', 'Fecha y hora', 'Cliente', 'Método de pago', 'Monto abonado', 'Saldo resultante', 'Operador'].map((h) => <th key={h} className={TH}>{h}</th>)}<th className={`${TH} text-right`}>Acciones</th></tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {datos.items.map((a) => (
                <tr key={a.id} className={`hover:bg-slate-50 ${a.anulado ? 'opacity-50' : ''}`}>
                  <td className={`${TD} font-mono font-bold text-slate-700`}>{a.codigo}</td>
                  <td className={`${TD} text-xs text-slate-500 font-mono`}>{fdt(a.fecha)}</td>
                  <td className={TD}><div className="font-semibold text-slate-800">{a.cliente}</div><div className="text-[10px] text-slate-400 font-mono">{a.cedula}</div></td>
                  <td className={`${TD} text-xs text-slate-600`}>{a.metodo}</td>
                  <td className={`${TD} font-bold text-emerald-600 ${a.anulado ? 'line-through' : ''}`}>{money(a.monto)}</td>
                  <td className={`${TD} font-semibold text-slate-700`}>{a.anulado ? '-' : money(a.saldoResultante)}</td>
                  <td className={`${TD} text-xs text-slate-500`}>{a.usuario}</td>
                  <td className={`${TD} text-right whitespace-nowrap`}>
                    {a.anulado ? <span className="px-2 py-1 rounded-full bg-rose-100 text-rose-700 text-[11px] font-bold">Anulado</span> : (
                      <>
                        <button onClick={() => verComprobante(a.id)} className="p-1.5 hover:bg-slate-100 rounded-lg" title="Ver comprobante"><Printer className="w-4 h-4 text-slate-600" /></button>{' '}
                        {esAdmin && <button onClick={() => setAnular(a)} className="px-2.5 py-1 rounded-lg bg-rose-50 text-rose-700 hover:bg-rose-100 text-xs font-bold">Anular</button>}
                      </>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {datos.items.length === 0 && <Vacio texto="No hay abonos registrados. Use Registrar abono para crear el primero." />}
        </div>
      </Tarjeta>

      {nuevo && <AbonoModal onClose={() => setNuevo(false)} onSaved={(d) => { setNuevo(false); setRecibo(d); refrescar(); }} />}
      {recibo && <ReciboModal data={recibo} onClose={() => setRecibo(null)} />}
      {anular && <ConfirmModal titulo={`Anular abono ${anular.codigo}`} mensaje={`Se anulará el abono de ${money(anular.monto)} de ${anular.cliente}. El saldo se recalculará y quedará registro en la bitácora.`} onClose={() => setAnular(null)} onConfirm={confirmarAnulacion} />}
    </>
  );
}
