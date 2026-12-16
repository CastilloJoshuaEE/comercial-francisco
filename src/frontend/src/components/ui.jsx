import { ESTADOS } from '../utils/format.js';

export const INPUT = 'w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-emerald-500 focus:outline-none bg-white';
export const LABEL = 'block text-xs font-semibold text-slate-700 mb-1';
export const BTN = 'px-3 py-1.5 border border-slate-200 rounded-lg text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed';
export const BTN_PRIMARIO = 'px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-lg disabled:opacity-50 disabled:cursor-not-allowed';
export const BTN_OSCURO = 'px-4 py-2 rounded-lg bg-slate-900 text-white hover:bg-slate-800 text-xs md:text-sm font-medium disabled:opacity-50';
export const TH = 'py-3 px-4';
export const TD = 'py-3 px-4';

export function Modal({ titulo, subtitulo, onClose, children, pie, ancho = 'max-w-lg' }) {
  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4" role="dialog" aria-modal="true">
      <div className={`bg-white rounded-2xl shadow-2xl w-full ${ancho} overflow-hidden max-h-[92vh] flex flex-col`}>
        <div className="bg-slate-900 text-white p-5 flex items-center justify-between shrink-0">
          <div>
            <h4 className="font-bold text-sm md:text-base leading-tight">{titulo}</h4>
            {subtitulo && <p className="text-xs text-slate-400">{subtitulo}</p>}
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-white text-2xl leading-none px-2" aria-label="Cerrar">&times;</button>
        </div>
        <div className="p-6 space-y-4 overflow-y-auto">{children}</div>
        {pie && <div className="p-4 bg-slate-50 border-t border-slate-100 flex justify-end gap-3 shrink-0">{pie}</div>}
      </div>
    </div>
  );
}

export function Campo({ etiqueta, requerido, ayuda, children }) {
  return (
    <div>
      <label className={LABEL}>{etiqueta}{requerido ? ' *' : ''}</label>
      {children}
      {ayuda && <p className="text-[10px] text-slate-400 mt-1">{ayuda}</p>}
    </div>
  );
}

export function EstadoBadge({ cliente }) {
  if (cliente.activo === false) return <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-slate-200 text-slate-600">Inactivo</span>;
  const [texto, clase] = ESTADOS[cliente.estado];
  return <span className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${clase}`}>{texto}</span>;
}

export function Tarjeta({ children, className = '' }) {
  return <div className={`bg-white rounded-xl border border-slate-200 shadow-sm ${className}`}>{children}</div>;
}

export function Vacio({ texto }) {
  return <p className="p-6 text-xs text-slate-400 text-center">{texto}</p>;
}
