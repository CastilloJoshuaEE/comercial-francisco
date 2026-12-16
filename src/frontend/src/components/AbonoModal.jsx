import { useEffect, useState } from 'react';
import { abonosApi, clientesApi } from '../api/services.js';
import { msgError } from '../api/http.js';
import { useToast } from '../context/ToastContext.jsx';
import { fd, METODOS_PAGO, money } from '../utils/format.js';
import { BTN, BTN_PRIMARIO, Campo, INPUT, Modal } from './ui.jsx';

export default function AbonoModal({ clienteId, onClose, onSaved }) {
  const toast = useToast();
  const [clientes, setClientes] = useState([]);
  const [sel, setSel] = useState(clienteId ? String(clienteId) : '');
  const [monto, setMonto] = useState('');
  const [metodo, setMetodo] = useState(METODOS_PAGO[0]);
  const [nota, setNota] = useState('');
  const [enviando, setEnviando] = useState(false);

  useEffect(() => {
    clientesApi.listar({ activos: 1 }).then((lista) => {
      setClientes(lista);
      setSel((actual) => actual || (lista[0] ? String(lista[0].id) : ''));
    }).catch((e) => toast(msgError(e), 'error'));
  }, [toast]);

  const cliente = clientes.find((c) => String(c.id) === sel);
  const m = parseFloat(monto);
  const error = !cliente ? 'Seleccione un cliente.'
    : !(m > 0) ? (monto ? 'El monto debe ser mayor a cero.' : 'Ingrese el monto del abono.')
    : m > cliente.saldo + 1e-9 ? 'El monto del abono no puede ser mayor al saldo pendiente.' : '';
  const nuevoSaldo = cliente ? (error ? cliente.saldo : cliente.saldo - m) : 0;

  const guardar = async () => {
    setEnviando(true);
    try {
      const data = await abonosApi.registrar({ clienteId: Number(sel), monto: m, metodo, nota });
      toast(`Abono de ${money(m)} registrado con éxito.`);
      onSaved(data);
    } catch (e) {
      toast(msgError(e), 'error');
      setEnviando(false);
    }
  };

  return (
    <Modal
      titulo="Registrar nuevo abono"
      subtitulo="Emisión de comprobante para Comercial Francisco"
      onClose={onClose}
      pie={<><button className={`${BTN} !px-4 !py-2`} onClick={onClose}>Cancelar</button><button className={BTN_PRIMARIO} disabled={Boolean(error) || enviando} onClick={guardar}>Confirmar y emitir comprobante</button></>}
    >
      <Campo etiqueta="Cliente" requerido>
        <select className={INPUT} value={sel} onChange={(e) => setSel(e.target.value)}>
          {clientes.map((c) => <option key={c.id} value={c.id}>{c.nombre} - {c.cedula}</option>)}
        </select>
      </Campo>

      <div className="grid grid-cols-2 gap-3 p-3.5 bg-slate-50 rounded-xl border border-slate-200 text-xs">
        <div><span className="text-slate-500 font-medium block">Deuda pendiente actual</span><span className="text-base font-black text-rose-600">{money(cliente?.saldo)}</span></div>
        <div><span className="text-slate-500 font-medium block">Fecha de próximo corte</span><span className="text-sm font-bold text-slate-700">{fd(cliente?.fechaCorte)}</span></div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Campo etiqueta="Monto del abono ($)" requerido>
          <input type="number" step="0.01" min="0.01" value={monto} onChange={(e) => setMonto(e.target.value)} placeholder="0.00" className={`${INPUT} font-bold`} />
        </Campo>
        <Campo etiqueta="Forma de pago" requerido>
          <select className={INPUT} value={metodo} onChange={(e) => setMetodo(e.target.value)}>
            {METODOS_PAGO.map((x) => <option key={x}>{x}</option>)}
          </select>
        </Campo>
      </div>

      <div className="p-3 bg-emerald-50 rounded-xl border border-emerald-200 flex items-center justify-between text-xs gap-3">
        <div><span className="text-emerald-800 font-medium block">Nuevo saldo proyectado</span><span className="text-lg font-black text-emerald-900">{money(nuevoSaldo)}</span></div>
        <span className={`text-[11px] font-semibold px-2 py-1 rounded text-right ${error ? (monto ? 'bg-rose-100 text-rose-700' : 'bg-slate-100 text-slate-600') : 'bg-emerald-100 text-emerald-700'}`}>
          {error || (Math.abs(nuevoSaldo) < 0.005 ? 'La deuda se cancelará por completo' : 'Listo para registrar')}
        </span>
      </div>

      <Campo etiqueta="Observación / nota de caja">
        <input className={INPUT} value={nota} maxLength={200} onChange={(e) => setNota(e.target.value)} placeholder="Ej: abono quincenal pactado" />
      </Campo>
    </Modal>
  );
}
