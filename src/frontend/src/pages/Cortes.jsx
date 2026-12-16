import { useCallback, useEffect, useState } from 'react';
import { BellRing } from 'lucide-react';
import { cortesApi, notificacionesApi } from '../api/services.js';
import { msgError } from '../api/http.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useData } from '../context/DataContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import HistorialModal from '../components/HistorialModal.jsx';
import { BTN, BTN_PRIMARIO, Campo, EstadoBadge, INPUT, Modal, TD, TH, Tarjeta } from '../components/ui.jsx';
import { fd, money } from '../utils/format.js';

function CorteModal({ clientes, clienteId, onClose, onSaved }) {
  const toast = useToast();
  const [sel, setSel] = useState(clienteId ? String(clienteId) : String(clientes[0]?.id || ''));
  const inicial = clientes.find((c) => String(c.id) === (clienteId ? String(clienteId) : sel));
  const [fecha, setFecha] = useState(inicial?.fechaCorte || '');

  const cambiarCliente = (id) => {
    setSel(id);
    setFecha(clientes.find((c) => String(c.id) === id)?.fechaCorte || '');
  };

  const guardar = async () => {
    if (!fecha) return toast('Complete los campos obligatorios.', 'error');
    try {
      await cortesApi.definir(Number(sel), fecha);
      toast('Fecha de corte actualizada.');
      onSaved();
    } catch (e) { toast(msgError(e), 'error'); }
  };

  return (
    <Modal titulo={clienteId ? 'Editar fecha de corte' : 'Definir fecha de corte'} subtitulo="Por cliente" onClose={onClose}
      pie={<><button className={`${BTN} !px-4 !py-2`} onClick={onClose}>Cancelar</button><button className={BTN_PRIMARIO} onClick={guardar}>Guardar fecha</button></>}>
      <Campo etiqueta="Cliente" requerido>
        <select className={INPUT} value={sel} onChange={(e) => cambiarCliente(e.target.value)}>
          {clientes.map((c) => <option key={c.id} value={c.id}>{c.nombre} - {c.cedula}</option>)}
        </select>
      </Campo>
      <Campo etiqueta="Fecha de corte" requerido ayuda="No puede ser anterior al otorgamiento ni repetir la fecha registrada.">
        <input type="date" className={INPUT} value={fecha} onChange={(e) => setFecha(e.target.value)} />
      </Campo>
    </Modal>
  );
}

function ConfigNotificaciones({ clientes, onVolver }) {
  const toast = useToast();
  const { refrescar } = useData();
  const [dias, setDias] = useState('');
  const [auto, setAuto] = useState(true);
  const [destino, setDestino] = useState('todos');

  useEffect(() => {
    notificacionesApi.config().then((c) => { setDias(String(c.dias)); setAuto(c.auto); setDestino(c.destino); }).catch((e) => toast(msgError(e), 'error'));
  }, [toast]);

  const valido = /^[1-9]\d*$/.test(dias.trim());
  const previa = valido && auto ? clientes.filter((c) => c.saldo > 0 && c.diasParaCorte !== null && c.diasParaCorte >= 0 && c.diasParaCorte <= Number(dias)) : [];

  const guardar = async () => {
    if (!valido) return toast('La anticipación debe ser un número entero mayor a cero.', 'error');
    try {
      await notificacionesApi.guardarConfig({ dias: Number(dias), auto, destino });
      toast('Configuración de notificaciones guardada.');
      refrescar();
    } catch (e) { toast(msgError(e), 'error'); }
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h3 className="text-base font-bold text-slate-800">Configuración de notificaciones de vencimiento</h3>
          <p className="text-xs text-slate-500 mt-1">Defina con cuántos días de anticipación se generan las alertas antes de cada fecha de corte.</p>
        </div>
        <button onClick={onVolver} className={`${BTN} !py-2 shrink-0`}>&larr; Volver a cortes</button>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <Tarjeta className="p-6 space-y-4">
          <h4 className="font-bold text-slate-800 text-sm">Parámetros de la alerta</h4>
          <Campo etiqueta="Anticipación (días antes de la fecha de corte)" requerido ayuda="Debe ser un número entero mayor a cero.">
            <input type="number" min="1" step="1" className={INPUT} value={dias} onChange={(e) => setDias(e.target.value)} />
          </Campo>
          <label className="flex items-center justify-between gap-3 cursor-pointer">
            <span><span className="block text-sm font-semibold text-slate-700">Generación automática de alertas</span><span className="text-xs text-slate-500">Las alertas se generan cada día para clientes con saldo pendiente.</span></span>
            <input type="checkbox" checked={auto} onChange={(e) => setAuto(e.target.checked)} className="w-5 h-5 accent-emerald-600" />
          </label>
          <Campo etiqueta="Destino de la alerta">
            <select className={INPUT} value={destino} onChange={(e) => setDestino(e.target.value)}>
              <option value="todos">Panel de alertas del sistema (cajero y administrador)</option>
              <option value="admin">Solo administrador</option>
            </select>
          </Campo>
          <button onClick={guardar} className={BTN_PRIMARIO}>Guardar configuración</button>
        </Tarjeta>
        <Tarjeta className="p-6">
          <h4 className="font-bold text-slate-800 text-sm mb-3">Vista previa de alertas</h4>
          <div className="space-y-2 text-xs text-slate-600">
            {valido ? <p>Con una anticipación de {dias} días, hoy se notificará a:</p> : <p className="text-rose-600 font-semibold">La anticipación debe ser un número entero mayor a cero.</p>}
            {valido && previa.length === 0 && <p className="text-slate-400">No existen clientes con saldo pendiente para notificar.</p>}
            {previa.map((c) => (
              <div key={c.id} className="p-3 rounded-lg border border-slate-100 bg-slate-50 flex gap-2">
                <span className="w-2 h-2 mt-1.5 rounded-full bg-amber-500 shrink-0" />
                <div><p className="font-bold text-slate-800 text-sm">{c.nombre}</p><p>Corte {fd(c.fechaCorte)} - Saldo {money(c.saldo)}</p></div>
              </div>
            ))}
            <p className="text-[11px] text-slate-400 pt-2">Las notificaciones no sustituyen la comunicación directa con el cliente.</p>
          </div>
        </Tarjeta>
      </div>
    </div>
  );
}

function Lista({ titulo, etiqueta, color, clientes, onHistorial }) {
  const c = color === 'rose'
    ? { borde: 'border-rose-200', cab: 'bg-rose-50/70 border-rose-100', punto: 'bg-rose-500', tag: 'text-rose-600 bg-rose-100', texto: 'text-rose-600' }
    : { borde: 'border-amber-200', cab: 'bg-amber-50/70 border-amber-100', punto: 'bg-amber-500', tag: 'text-amber-700 bg-amber-100', texto: 'text-amber-700' };
  return (
    <div className={`bg-white rounded-xl border ${c.borde} shadow-sm overflow-hidden`}>
      <div className={`p-4 ${c.cab} border-b flex items-center justify-between`}>
        <div className="flex items-center gap-2"><span className={`w-2.5 h-2.5 rounded-full ${c.punto}`} /><h4 className="font-bold text-slate-800 text-xs md:text-sm">{titulo}</h4></div>
        <span className={`text-xs font-bold ${c.tag} px-2 py-0.5 rounded`}>{etiqueta}</span>
      </div>
      <div className="p-2">
        {clientes.length === 0 && <p className="p-4 text-xs text-slate-400">Sin clientes en esta categoría.</p>}
        {clientes.map((cl) => (
          <div key={cl.id} className="m-2 p-3 rounded-xl border border-slate-100 bg-slate-50/70 flex justify-between gap-3">
            <div>
              <p className="font-bold text-slate-800 text-sm">{cl.nombre}</p>
              <p className={`text-xs font-medium ${c.texto}`}>Corte: {fd(cl.fechaCorte)} - {cl.diasParaCorte < 0 ? `${-cl.diasParaCorte} días de atraso` : cl.diasParaCorte === 0 ? 'hoy' : `en ${cl.diasParaCorte} días`}</p>
              <p className="text-[11px] text-slate-500 mt-1">Tel: {cl.telefono}</p>
            </div>
            <div className="text-right"><p className={`font-black ${c.texto}`}>{money(cl.saldo)}</p><button onClick={() => onHistorial(cl.id)} className={`${BTN} mt-1`}>Ver historial</button></div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function Cortes() {
  const toast = useToast();
  const { esAdmin } = useAuth();
  const { version, refrescar } = useData();
  const [clientes, setClientes] = useState([]);
  const [cfg, setCfg] = useState(null);
  const [vista, setVista] = useState('lista');
  const [corte, setCorte] = useState(null);
  const [historial, setHistorial] = useState(null);

  useEffect(() => {
    Promise.all([cortesApi.listar(), notificacionesApi.config()])
      .then(([c, n]) => { setClientes(c); setCfg(n); })
      .catch((e) => toast(msgError(e), 'error'));
  }, [version, toast]);

  const cerrarHistorial = useCallback(() => setHistorial(null), []);
  const conSaldo = clientes.filter((c) => c.saldo > 0 && c.fechaCorte);
  const vencidos = conSaldo.filter((c) => c.diasParaCorte < 0);
  const proximos = conSaldo.filter((c) => c.diasParaCorte >= 0 && c.diasParaCorte <= 7);

  if (esAdmin && vista === 'config') return <ConfigNotificaciones clientes={clientes} onVolver={() => setVista('lista')} />;

  return (
    <>
      {esAdmin ? (
        <div className="space-y-5">
          <Tarjeta className="p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div><h3 className="text-base font-bold text-slate-800">Gestión de fechas de corte</h3><p className="text-xs text-slate-500 mt-1">Defina o actualice las fechas de corte por cliente y revise los saldos por corte.</p></div>
            <div className="flex gap-2">
              <button onClick={() => setVista('config')} className={`${BTN} !py-2`}>Configurar notificaciones</button>
              <button onClick={() => setCorte({})} className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-semibold">Definir fecha de corte</button>
            </div>
          </Tarjeta>
          <Tarjeta className="overflow-x-auto">
            <table className="w-full text-left text-xs md:text-sm">
              <thead className="bg-slate-50 text-slate-600 font-semibold border-b border-slate-200 text-[11px]">
                <tr>{['Cliente', 'Otorgamiento', 'Fecha de corte', 'Saldo por corte', 'Cuotas vencidas', 'Estado'].map((h) => <th key={h} className={TH}>{h}</th>)}<th className={`${TH} text-right`}>Acciones</th></tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {clientes.map((c) => (
                  <tr key={c.id} className="hover:bg-slate-50">
                    <td className={TD}><div className="font-bold text-slate-800">{c.nombre}</div><div className="text-[11px] text-slate-500 font-mono">{c.cedula}</div></td>
                    <td className={`${TD} font-mono text-xs`}>{fd(c.fechaOtorgamiento)}</td>
                    <td className={`${TD} font-mono text-xs`}>{fd(c.fechaCorte)}</td>
                    <td className={`${TD} font-bold`}>{money(c.saldo)}</td>
                    <td className={`${TD} ${c.estado === 'vencido' ? 'text-rose-600 font-bold' : 'text-slate-400'}`}>{money(c.estado === 'vencido' ? c.saldo : 0)}</td>
                    <td className={TD}><EstadoBadge cliente={c} /></td>
                    <td className={`${TD} text-right whitespace-nowrap`}><button className={BTN} onClick={() => setCorte(c)}>Editar</button>{' '}<button className={BTN} onClick={() => setHistorial(c.id)}>Ver saldo</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Tarjeta>
        </div>
      ) : (
        <div className="space-y-6">
          <div className="bg-gradient-to-r from-amber-500/10 via-amber-500/5 to-transparent p-5 rounded-xl border border-amber-200/80 flex items-start gap-3">
            <div className="p-2 bg-amber-500 text-white rounded-lg mt-0.5"><BellRing className="w-5 h-5" /></div>
            <div>
              <h4 className="text-sm font-bold text-amber-900">Notificación y alerta de cortes</h4>
              <p className="text-xs text-amber-800 mt-0.5 leading-relaxed">El sistema detecta los clientes con {cfg?.dias ?? 3} días de anticipación al corte y los muestra a caja para recordatorio por WhatsApp o llamada en mostrador.</p>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <Lista titulo="Vencidos / mora crítica" etiqueta="Cobro urgente" color="rose" clientes={vencidos} onHistorial={setHistorial} />
            <Lista titulo="Próximos cortes (0 - 7 días)" etiqueta="Notificar hoy" color="amber" clientes={proximos} onHistorial={setHistorial} />
          </div>
        </div>
      )}

      {corte && <CorteModal clientes={clientes} clienteId={corte.id} onClose={() => setCorte(null)} onSaved={() => { setCorte(null); refrescar(); }} />}
      {historial && <HistorialModal clienteId={historial} onClose={cerrarHistorial} />}
    </>
  );
}
