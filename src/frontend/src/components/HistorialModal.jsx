import { useEffect, useState } from 'react';
import { ArrowDownLeft, Plus } from 'lucide-react';
import { clientesApi } from '../api/services.js';
import { msgError } from '../api/http.js';
import { useToast } from '../context/ToastContext.jsx';
import { fdt, money } from '../utils/format.js';
import { BTN, Modal } from './ui.jsx';

const TITULOS = { credito: 'Crédito otorgado', abono: 'Abono registrado', anulacion: 'Abono anulado' };

export default function HistorialModal({ clienteId, onClose }) {
  const toast = useToast();
  const [data, setData] = useState(null);

  useEffect(() => {
    clientesApi.historial(clienteId).then(setData).catch((e) => { toast(msgError(e), 'error'); onClose(); });
  }, [clienteId, toast, onClose]);

  if (!data) return null;
  const { cliente, movimientos } = data;

  return (
    <Modal
      titulo={cliente.nombre}
      subtitulo={`Cédula: ${cliente.cedula} - Teléfono: ${cliente.telefono}`}
      onClose={onClose}
      ancho="max-w-2xl"
      pie={<button className={`${BTN} !px-4 !py-2`} onClick={onClose}>Cerrar</button>}
    >
      <div className="grid grid-cols-3 gap-3 p-3 bg-slate-50 rounded-xl border border-slate-200 text-center text-xs">
        <div><span className="text-slate-500 block">Deuda total otorgada</span><span className="text-sm font-bold text-slate-800">{money(cliente.deudaInicial)}</span></div>
        <div><span className="text-slate-500 block">Total pagado</span><span className="text-sm font-bold text-emerald-600">{money(cliente.totalAbonado)}</span></div>
        <div><span className="text-slate-500 block">Saldo actual</span><span className="text-base font-black text-rose-600">{money(cliente.saldo)}</span></div>
      </div>
      <h5 className="text-xs font-bold text-slate-500">Línea de tiempo de operaciones</h5>
      <div className="max-h-72 overflow-y-auto space-y-2.5 pr-2">
        {movimientos.length === 0 && <p className="text-xs text-slate-400">Este cliente aún no tiene movimientos.</p>}
        {[...movimientos].reverse().map((h, i) => {
          const suma = h.tipo !== 'abono';
          return (
            <div key={i} className="flex items-start gap-3 p-3 rounded-xl border border-slate-100 bg-slate-50/70 text-xs">
              <div className={`w-7 h-7 rounded-lg ${suma ? 'bg-slate-900' : 'bg-emerald-500'} text-white flex items-center justify-center shrink-0`}>
                {suma ? <Plus className="w-4 h-4" /> : <ArrowDownLeft className="w-4 h-4" />}
              </div>
              <div className="flex-1">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-slate-800">{TITULOS[h.tipo]}</span>
                  <span className={`font-black ${suma ? 'text-slate-900' : 'text-emerald-600'}`}>{suma ? '+' : '-'}{money(h.monto)}</span>
                </div>
                <p className="text-[11px] text-slate-500 mt-0.5">{h.nota}</p>
                <div className="flex items-center justify-between text-[10px] text-slate-400 mt-1 pt-1 border-t border-slate-200/50">
                  <span>{fdt(h.fecha)} - {h.usuario || '-'}</span>
                  <span className="font-bold text-slate-600">Saldo tras el movimiento: {money(h.saldo)}</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
      <p className="text-[11px] text-slate-400">Cada registro conserva fecha, hora y usuario.</p>
    </Modal>
  );
}
