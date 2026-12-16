import { Printer } from 'lucide-react';
import { fd, fdt, money } from '../utils/format.js';
import { BTN, Modal } from './ui.jsx';

// data: { abono, saldoAnterior, nuevoSaldo, fechaCorte }
export default function ReciboModal({ data, onClose }) {
  const { abono, saldoAnterior, nuevoSaldo, fechaCorte } = data;
  const fila = (t, v) => <div className="flex justify-between"><span>{t}</span><span className="font-bold text-right">{v}</span></div>;

  return (
    <Modal
      titulo="Comprobante de abono"
      onClose={onClose}
      ancho="max-w-md"
      pie={<>
        <button className={`${BTN} !px-4 !py-2`} onClick={onClose}>Cerrar</button>
        <button className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-lg flex items-center gap-1.5" onClick={() => window.print()}>
          <Printer className="w-4 h-4" /><span>Imprimir recibo</span>
        </button>
      </>}
    >
      <div id="recibo-imprimible" className="p-5 bg-amber-50/40 text-slate-800 font-mono text-xs border border-dashed border-slate-300 rounded-lg">
        <div className="text-center pb-4 border-b border-slate-300 space-y-1">
          <h3 className="font-bold text-sm tracking-wider uppercase">Comercial Francisco</h3>
          <p className="text-[10px] text-slate-500">Venta de abarrotes y mercadería en general</p>
          <p className="text-[10px] font-bold text-emerald-700 mt-2">COMPROBANTE DE PAGO / ABONO</p>
          <p className="text-[10px] text-slate-500">{abono.comprobante}</p>
        </div>
        <div className="py-3 space-y-1 text-[11px] border-b border-slate-300">
          {fila('Fecha:', fdt(abono.fecha))}
          {fila('Cliente:', abono.cliente)}
          {fila('Cédula:', abono.cedula)}
          {fila('Cajero/Op:', abono.usuario)}
          {fila('Método:', abono.metodo)}
        </div>
        <div className="py-3 space-y-1">
          <div className="flex justify-between text-slate-600"><span>Saldo anterior:</span><span>{money(saldoAnterior)}</span></div>
          <div className="flex justify-between text-emerald-700 font-bold text-sm py-1"><span>ABONO RECIBIDO:</span><span>{money(abono.monto)}</span></div>
          <div className="flex justify-between font-black text-rose-700 border-t border-slate-300 pt-1"><span>NUEVO SALDO DEUDOR:</span><span>{money(nuevoSaldo)}</span></div>
          <div className="flex justify-between text-[10px] text-slate-500 pt-1"><span>Próximo corte:</span><span>{fd(fechaCorte)}</span></div>
        </div>
        <div className="text-center pt-3 border-t border-dashed border-slate-300 text-[10px] text-slate-500 space-y-1">
          <p>Gracias por su abono.</p>
          <p>Conserve este comprobante para cualquier cotejo de saldo.</p>
        </div>
      </div>
    </Modal>
  );
}
