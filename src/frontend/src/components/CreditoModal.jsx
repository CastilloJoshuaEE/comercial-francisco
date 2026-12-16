import { useEffect, useState } from 'react';
import { clientesApi, creditosApi } from '../api/services.js';
import { msgError } from '../api/http.js';
import { useToast } from '../context/ToastContext.jsx';
import { hoyISO, sumarDias } from '../utils/format.js';
import { BTN, BTN_PRIMARIO, Campo, INPUT, Modal } from './ui.jsx';

export default function CreditoModal({ clienteId, onClose, onSaved }) {
  const toast = useToast();
  const hoy = hoyISO();
  const [clientes, setClientes] = useState([]);
  const [sel, setSel] = useState(clienteId ? String(clienteId) : '');
  const [monto, setMonto] = useState('');
  const [plazo, setPlazo] = useState('30');
  const [otorgamiento, setOtorgamiento] = useState(hoy);
  const [corte, setCorte] = useState(sumarDias(hoy, 30));
  const [detalle, setDetalle] = useState('');
  const [enviando, setEnviando] = useState(false);

  useEffect(() => {
    clientesApi.listar({ activos: 1 }).then((lista) => {
      setClientes(lista);
      setSel((actual) => actual || (lista[0] ? String(lista[0].id) : ''));
    }).catch((e) => toast(msgError(e), 'error'));
  }, [toast]);

  const recalcular = (fecha, dias) => { if (fecha) setCorte(sumarDias(fecha, Number(dias))); };

  const guardar = async () => {
    if (!(parseFloat(monto) > 0)) return toast('El monto debe ser mayor a cero.', 'error');
    if (!otorgamiento || !corte) return toast('Complete los campos obligatorios.', 'error');
    if (corte < otorgamiento) return toast('La fecha de corte no puede ser anterior a la fecha de otorgamiento.', 'error');
    setEnviando(true);
    try {
      const cli = await creditosApi.registrar({ clienteId: Number(sel), monto: parseFloat(monto), fechaOtorgamiento: otorgamiento, fechaCorte: corte, detalle });
      toast(`Crédito autorizado para ${cli.nombre}.`);
      onSaved(cli);
    } catch (e) {
      toast(msgError(e), 'error');
      setEnviando(false);
    }
  };

  return (
    <Modal
      titulo="Apertura de nuevo crédito"
      subtitulo="Autorización requerida por el administrador"
      onClose={onClose}
      pie={<><button className={`${BTN} !px-4 !py-2`} onClick={onClose}>Cancelar</button><button className="px-5 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-lg disabled:opacity-50" disabled={enviando} onClick={guardar}>Autorizar y registrar crédito</button></>}
    >
      <Campo etiqueta="Cliente solicitante" requerido>
        <select className={INPUT} value={sel} onChange={(e) => setSel(e.target.value)}>
          {clientes.map((c) => <option key={c.id} value={c.id}>{c.nombre} - {c.cedula}</option>)}
        </select>
      </Campo>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Campo etiqueta="Monto a otorgar ($)" requerido>
          <input type="number" min="0.01" step="0.01" value={monto} onChange={(e) => setMonto(e.target.value)} placeholder="250.00" className={`${INPUT} font-bold`} />
        </Campo>
        <Campo etiqueta="Plazo / modalidad" requerido>
          <select className={INPUT} value={plazo} onChange={(e) => { setPlazo(e.target.value); recalcular(otorgamiento, e.target.value); }}>
            <option value="15">Quincenal (15 días)</option>
            <option value="30">Mensual (30 días)</option>
            <option value="45">45 días</option>
            <option value="60">Bimestral (60 días)</option>
          </select>
        </Campo>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Campo etiqueta="Fecha de otorgamiento" requerido>
          <input type="date" className={INPUT} value={otorgamiento} onChange={(e) => { setOtorgamiento(e.target.value); recalcular(e.target.value, plazo); }} />
        </Campo>
        <Campo etiqueta="Fecha de corte" requerido ayuda="No puede ser anterior al otorgamiento.">
          <input type="date" className={INPUT} value={corte} onChange={(e) => setCorte(e.target.value)} />
        </Campo>
      </div>
      <Campo etiqueta="Concepto / mercadería retirada">
        <textarea rows={2} maxLength={300} className={INPUT} value={detalle} onChange={(e) => setDetalle(e.target.value)} placeholder="Detalle de víveres, electrodomésticos o abarrotes" />
      </Campo>
    </Modal>
  );
}
