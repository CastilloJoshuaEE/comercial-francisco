import { useCallback, useEffect, useState } from 'react';
import { UserPlus } from 'lucide-react';
import { clientesApi } from '../api/services.js';
import { codigoError, msgError } from '../api/http.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useData } from '../context/DataContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import AbonoModal from '../components/AbonoModal.jsx';
import ConfirmModal from '../components/ConfirmModal.jsx';
import HistorialModal from '../components/HistorialModal.jsx';
import ReciboModal from '../components/ReciboModal.jsx';
import { BTN, BTN_PRIMARIO, Campo, EstadoBadge, INPUT, Modal, Tarjeta } from '../components/ui.jsx';
import { fd, money } from '../utils/format.js';

function ClienteModal({ cliente, onClose, onSaved }) {
  const toast = useToast();
  const [f, setF] = useState({ cedula: cliente?.cedula || '', nombre: cliente?.nombre || '', telefono: cliente?.telefono || '', direccion: cliente?.direccion || '', correo: cliente?.correo || '' });
  const [enviando, setEnviando] = useState(false);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  const guardar = async () => {
    if (!f.cedula.trim() || !f.nombre.trim() || !f.telefono.trim()) return toast('Complete los campos obligatorios.', 'error');
    if (!/^\d{10}$/.test(f.cedula.trim())) return toast('La cédula debe tener 10 dígitos numéricos.', 'error');
    setEnviando(true);
    try {
      const guardado = cliente ? await clientesApi.actualizar(cliente.id, f) : await clientesApi.crear(f);
      toast(`Cliente guardado: ${guardado.nombre}`);
      onSaved();
    } catch (e) {
      toast(msgError(e), 'error');
      setEnviando(false);
    }
  };

  return (
    <Modal titulo={cliente ? 'Editar cliente' : 'Registrar nuevo cliente'} subtitulo="Datos de identificación y contacto" onClose={onClose}
      pie={<><button className={`${BTN} !px-4 !py-2`} onClick={onClose}>Cancelar</button><button className={BTN_PRIMARIO} disabled={enviando} onClick={guardar}>Guardar cliente</button></>}>
      <Campo etiqueta="Cédula o identificación" requerido ayuda="Formato: 10 dígitos numéricos."><input className={INPUT} value={f.cedula} maxLength={10} onChange={set('cedula')} placeholder="0912345678" /></Campo>
      <Campo etiqueta="Nombres y apellidos" requerido><input className={INPUT} value={f.nombre} onChange={set('nombre')} /></Campo>
      <Campo etiqueta="Teléfono" requerido><input className={INPUT} value={f.telefono} onChange={set('telefono')} placeholder="09XXXXXXXX" /></Campo>
      <Campo etiqueta="Dirección"><input className={INPUT} value={f.direccion} onChange={set('direccion')} /></Campo>
      <Campo etiqueta="Correo electrónico (opcional)"><input className={INPUT} value={f.correo} onChange={set('correo')} placeholder="correo@ejemplo.com" /></Campo>
    </Modal>
  );
}

export default function Clientes() {
  const toast = useToast();
  const { esAdmin } = useAuth();
  const { version, refrescar } = useData();
  const [lista, setLista] = useState([]);
  const [q, setQ] = useState('');
  const [editar, setEditar] = useState(null);
  const [abono, setAbono] = useState(null);
  const [historial, setHistorial] = useState(null);
  const [recibo, setRecibo] = useState(null);
  const [confirmar, setConfirmar] = useState(null);

  useEffect(() => {
    clientesApi.listar({ q }).then(setLista).catch((e) => toast(msgError(e), 'error'));
  }, [version, q, toast]);

  const cerrarHistorial = useCallback(() => setHistorial(null), []);

  const alternar = async (c, autorizar = false) => {
    try {
      await clientesApi.cambiarEstado(c.id, { activo: !c.activo, autorizar });
      toast(c.activo ? 'Cliente desactivado.' : 'Cliente reactivado.');
      setConfirmar(null);
      refrescar();
    } catch (e) {
      if (codigoError(e) === 'DEUDA_ACTIVA') {
        setConfirmar({ titulo: 'Cliente con deuda activa', mensaje: `El cliente tiene deudas activas y no puede desactivarse sin autorización. ¿Autoriza desactivar a ${c.nombre} con saldo de ${money(c.saldo)}?`, accion: () => alternar(c, true) });
      } else toast(msgError(e), 'error');
    }
  };

  return (
    <>
      <Tarjeta className="p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h3 className="text-base font-bold text-slate-800">Directorio de clientes registrados</h3>
          <p className="text-xs text-slate-500 mt-1">Control de clientes aptos para crédito en mostrador y caja.</p>
        </div>
        <button onClick={() => setEditar({})} className="flex items-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-semibold"><UserPlus className="w-4 h-4" />Registrar nuevo cliente</button>
      </Tarjeta>

      <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar por nombre o cédula..." className={`${INPUT} sm:!w-96`} />

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {lista.map((c) => {
          const inactivo = c.activo === false;
          const filas = [['Deuda inicial', money(c.deudaInicial), ''], ['Total abonado', money(c.totalAbonado), 'text-emerald-600'], ['Saldo restante', money(c.saldo), 'text-slate-800'], ['Fecha de corte', fd(c.fechaCorte), '']];
          return (
            <Tarjeta key={c.id} className={`p-5 ${inactivo ? 'opacity-60' : ''}`}>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-emerald-100 text-emerald-700 font-bold text-sm flex items-center justify-center">{c.nombre.split(' ').map((w) => w[0]).slice(0, 2).join('')}</div>
                <div className="flex-1 min-w-0"><h4 className="font-bold text-slate-800 text-sm truncate">{c.nombre}</h4><span className="text-xs font-mono text-slate-500">CI: {c.cedula}</span></div>
                <EstadoBadge cliente={c} />
              </div>
              <dl className="mt-3 pt-3 border-t border-slate-100 text-xs space-y-1.5">
                {filas.map(([t, v, cl]) => <div key={t} className="flex justify-between"><dt className="text-slate-500">{t}</dt><dd className={`font-semibold ${cl || 'text-slate-700'}`}>{v}</dd></div>)}
              </dl>
              <div className="flex flex-wrap gap-1.5 mt-4">
                <button className={BTN} onClick={() => setHistorial(c.id)}>Historial</button>
                {!inactivo && <button className={BTN} disabled={c.saldo <= 0} onClick={() => setAbono(c.id)}>Abonar</button>}
                {esAdmin && <button className={BTN} onClick={() => setEditar(c)}>Editar</button>}
                {esAdmin && <button className={`${BTN} !text-rose-700 !bg-rose-50`} onClick={() => alternar(c)}>{inactivo ? 'Reactivar' : 'Desactivar'}</button>}
              </div>
            </Tarjeta>
          );
        })}
      </div>
      {lista.length === 0 && <p className="text-xs text-slate-400">No se encontraron clientes. Registre uno nuevo para comenzar.</p>}

      {editar && <ClienteModal cliente={editar.id ? editar : null} onClose={() => setEditar(null)} onSaved={() => { setEditar(null); refrescar(); }} />}
      {abono && <AbonoModal clienteId={abono} onClose={() => setAbono(null)} onSaved={(d) => { setAbono(null); setRecibo(d); refrescar(); }} />}
      {historial && <HistorialModal clienteId={historial} onClose={cerrarHistorial} />}
      {recibo && <ReciboModal data={recibo} onClose={() => setRecibo(null)} />}
      {confirmar && <ConfirmModal titulo={confirmar.titulo} mensaje={confirmar.mensaje} onClose={() => setConfirmar(null)} onConfirm={confirmar.accion} />}
    </>
  );
}
