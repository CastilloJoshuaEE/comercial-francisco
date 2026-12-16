import { useCallback, useEffect, useState } from 'react';
import { AlarmClock, Clock, Download, Plus, Receipt, Search, TrendingUp, UserX, Wallet, Eye, Banknote } from 'lucide-react';
import { clientesApi, dashboardApi } from '../api/services.js';
import { msgError } from '../api/http.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useData } from '../context/DataContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import AbonoModal from '../components/AbonoModal.jsx';
import CreditoModal from '../components/CreditoModal.jsx';
import HistorialModal from '../components/HistorialModal.jsx';
import ReciboModal from '../components/ReciboModal.jsx';
import { BTN_OSCURO, EstadoBadge, INPUT, TD, TH, Tarjeta, Vacio } from '../components/ui.jsx';
import { descargarCsv } from '../utils/csv.js';
import { ESTADOS, fd, money } from '../utils/format.js';

function Kpi({ titulo, valor, detalle, icono: Icono, color, fondo, colorValor = 'text-slate-800' }) {
  return (
    <Tarjeta className="p-5 flex items-center justify-between">
      <div>
        <p className="text-xs font-semibold text-slate-500">{titulo}</p>
        <h3 className={`text-2xl font-black mt-1 ${colorValor}`}>{valor}</h3>
        <span className={`text-[11px] font-medium flex items-center gap-1 mt-1 ${color}`}>{detalle}</span>
      </div>
      <div className={`w-12 h-12 ${fondo} ${color} rounded-xl flex items-center justify-center`}><Icono className="w-6 h-6" /></div>
    </Tarjeta>
  );
}

export default function Dashboard() {
  const toast = useToast();
  const { esAdmin } = useAuth();
  const { version, refrescar } = useData();
  const [resumen, setResumen] = useState(null);
  const [clientes, setClientes] = useState([]);
  const [q, setQ] = useState('');
  const [estado, setEstado] = useState('all');
  const [abono, setAbono] = useState(null);
  const [credito, setCredito] = useState(null);
  const [historial, setHistorial] = useState(null);
  const [recibo, setRecibo] = useState(null);

  useEffect(() => {
    Promise.all([dashboardApi.resumen(), clientesApi.listar({ activos: 1 })])
      .then(([r, c]) => { setResumen(r); setClientes(c); })
      .catch((e) => toast(msgError(e), 'error'));
  }, [version, toast]);

  const cerrarHistorial = useCallback(() => setHistorial(null), []);

  const filtrados = clientes.filter((c) => {
    const t = q.toLowerCase().trim();
    return (!t || c.nombre.toLowerCase().includes(t) || c.cedula.includes(t)) && (estado === 'all' || c.estado === estado);
  });

  const exportar = () => descargarCsv('cartera.csv', [
    { titulo: 'Cliente', valor: (c) => c.nombre }, { titulo: 'Cédula', valor: (c) => c.cedula }, { titulo: 'Teléfono', valor: (c) => c.telefono },
    { titulo: 'Deuda inicial', valor: (c) => c.deudaInicial.toFixed(2) }, { titulo: 'Total abonado', valor: (c) => c.totalAbonado.toFixed(2) },
    { titulo: 'Saldo restante', valor: (c) => c.saldo.toFixed(2) }, { titulo: 'Fecha de corte', valor: (c) => fd(c.fechaCorte) },
    { titulo: 'Estado', valor: (c) => ESTADOS[c.estado][0] },
  ], filtrados);

  return (
    <>
      {resumen && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-5">
          <Kpi titulo="Cartera total activa" valor={money(resumen.carteraTotal)} detalle={<><TrendingUp className="w-3.5 h-3.5" />{resumen.clientesConSaldo} clientes con saldo</>} icono={Wallet} color="text-emerald-600" fondo="bg-emerald-50" />
          <Kpi titulo="Recaudado hoy" valor={money(resumen.recaudadoHoy)} detalle={`${resumen.abonosHoy} abonos registrados hoy`} icono={Receipt} color="text-blue-600" fondo="bg-blue-50" />
          <Kpi titulo="Por vencer (7 días)" valor={`${resumen.porVencer.cantidad} clientes`} detalle={<><Clock className="w-3.5 h-3.5" />{money(resumen.porVencer.monto)} por recaudar</>} icono={AlarmClock} color="text-amber-600" fondo="bg-amber-50" colorValor="text-amber-600" />
          <Kpi titulo="Clientes morosos" valor={resumen.morosos.cantidad} detalle={`${money(resumen.morosos.monto)} en riesgo`} icono={UserX} color="text-rose-600" fondo="bg-rose-50" colorValor="text-rose-600" />
        </div>
      )}

      <Tarjeta className="p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex-1 flex flex-col sm:flex-row items-center gap-3">
          <div className="relative w-full sm:w-80">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar por cliente o cédula..." className={`${INPUT} !pl-9 bg-slate-50`} />
          </div>
          <select value={estado} onChange={(e) => setEstado(e.target.value)} className={`${INPUT} sm:!w-auto bg-slate-50`}>
            <option value="all">Todos los estados</option>
            <option value="al-dia">Al día</option>
            <option value="por-vencer">Por vencer (corte cercano)</option>
            <option value="vencido">Vencido (moroso)</option>
          </select>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          {esAdmin && <button onClick={() => setCredito({})} className={`${BTN_OSCURO} flex items-center gap-2`}><Plus className="w-4 h-4 text-emerald-400" />Nuevo crédito</button>}
          <button onClick={exportar} className="flex items-center gap-2 px-3.5 py-2 rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs md:text-sm font-medium"><Download className="w-4 h-4 text-slate-500" /><span className="hidden sm:inline">Exportar</span></button>
        </div>
      </Tarjeta>

      <Tarjeta className="overflow-hidden">
        <div className="p-4 border-b border-slate-100 flex items-center gap-2">
          <h3 className="font-bold text-slate-800 text-sm md:text-base">Listado maestro de cuentas por cobrar</h3>
          <span className="bg-slate-100 text-slate-600 text-xs font-semibold px-2 py-0.5 rounded-full">{filtrados.length} clientes</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs md:text-sm">
            <thead className="bg-slate-50/80 text-slate-600 font-semibold border-b border-slate-200 text-[11px]">
              <tr>{['Cliente / cédula', 'Teléfono', 'Deuda inicial', 'Total abonado', 'Saldo restante', 'Fecha de corte', 'Estado'].map((h) => <th key={h} className={TH}>{h}</th>)}<th className={`${TH} text-right`}>Acciones</th></tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtrados.map((c) => (
                <tr key={c.id} className="hover:bg-slate-50/80">
                  <td className={TD}><div className="font-bold text-slate-800">{c.nombre}</div><div className="text-[11px] text-slate-500 font-mono">C.I.: {c.cedula}</div></td>
                  <td className={`${TD} text-slate-600 font-mono`}>{c.telefono}</td>
                  <td className={`${TD} font-semibold text-slate-700`}>{money(c.deudaInicial)}</td>
                  <td className={`${TD} font-semibold text-emerald-600`}>{money(c.totalAbonado)}</td>
                  <td className={`${TD} font-black text-sm ${c.saldo > 0 ? (c.estado === 'vencido' ? 'text-rose-600' : 'text-slate-800') : 'text-slate-400'}`}>{money(c.saldo)}</td>
                  <td className={`${TD} font-mono text-xs text-slate-600`}>{fd(c.fechaCorte)}</td>
                  <td className={TD}><EstadoBadge cliente={c} /></td>
                  <td className={`${TD} text-right`}>
                    <div className="flex items-center justify-end gap-1.5">
                      <button onClick={() => setHistorial(c.id)} className="p-1.5 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100" title="Ver historial"><Eye className="w-4 h-4" /></button>
                      <button disabled={c.saldo <= 0} onClick={() => setAbono(c.id)} className="px-2.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold flex items-center gap-1 disabled:opacity-40 disabled:cursor-not-allowed"><Banknote className="w-3.5 h-3.5" />Abonar</button>
                      {esAdmin && <button onClick={() => setCredito({ id: c.id })} className="p-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white" title="Ampliar crédito"><Plus className="w-4 h-4 text-emerald-400" /></button>}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filtrados.length === 0 && <Vacio texto="No hay clientes que coincidan con la búsqueda." />}
        </div>
      </Tarjeta>

      {abono && <AbonoModal clienteId={abono} onClose={() => setAbono(null)} onSaved={(d) => { setAbono(null); setRecibo(d); refrescar(); }} />}
      {credito && <CreditoModal clienteId={credito.id} onClose={() => setCredito(null)} onSaved={() => { setCredito(null); refrescar(); }} />}
      {historial && <HistorialModal clienteId={historial} onClose={cerrarHistorial} />}
      {recibo && <ReciboModal data={recibo} onClose={() => setRecibo(null)} />}
    </>
  );
}
