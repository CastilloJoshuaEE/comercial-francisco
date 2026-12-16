import { createContext, useCallback, useContext, useRef, useState } from 'react';
import { AlertCircle, AlertTriangle, Check, Info } from 'lucide-react';

const ToastContext = createContext(null);
export const useToast = () => useContext(ToastContext);

const TIPOS = {
  success: ['bg-emerald-500', Check],
  error: ['bg-rose-500', AlertCircle],
  warning: ['bg-amber-500', AlertTriangle],
  info: ['bg-blue-500', Info],
};

export function ToastProvider({ children }) {
  const [toast, setToast] = useState(null);
  const timer = useRef();

  const mostrar = useCallback((mensaje, tipo = 'success') => {
    clearTimeout(timer.current);
    setToast({ mensaje, tipo });
    timer.current = setTimeout(() => setToast(null), 4000);
  }, []);

  const [color, Icono] = toast ? TIPOS[toast.tipo] || TIPOS.success : [];

  return (
    <ToastContext.Provider value={mostrar}>
      {children}
      {toast && (
        <div role="status" className="fixed bottom-5 right-5 bg-slate-900 text-white px-4 py-3 rounded-xl shadow-2xl flex items-center gap-3 text-xs z-[200] max-w-sm">
          <div className={`w-6 h-6 rounded-full ${color} flex items-center justify-center shrink-0`}>
            <Icono className="w-3.5 h-3.5 text-white" />
          </div>
          <p className="font-medium">{toast.mensaje}</p>
        </div>
      )}
    </ToastContext.Provider>
  );
}
