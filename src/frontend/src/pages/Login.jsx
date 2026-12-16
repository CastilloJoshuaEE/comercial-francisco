import { useState } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import { msgError } from '../api/http.js';
import { INPUT } from '../components/ui.jsx';

export default function Login() {
  const { login, aviso } = useAuth();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [enviando, setEnviando] = useState(false);

  const enviar = async (e) => {
    e.preventDefault();
    if (!username.trim() || !password) return setError('Complete los campos obligatorios.');
    setEnviando(true);
    try {
      await login(username.trim(), password);
    } catch (err) {
      setError(msgError(err));
      setEnviando(false);
    }
  };

  const mensaje = error || aviso;

  return (
    <div className="fixed inset-0 flex bg-slate-50">
      <div className="hidden md:flex w-1/2 bg-slate-900 text-white p-16 flex-col justify-between">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-emerald-600 flex items-center justify-center font-bold text-xl">CF</div>
          <div><h1 className="font-bold text-xl leading-tight">Comercial Francisco</h1><span className="text-sm text-emerald-400">Control de Créditos v1.0</span></div>
        </div>
        <div>
          <h2 className="text-4xl font-bold leading-tight">Administración de créditos<br />y abonos de clientes</h2>
          <p className="mt-4 text-slate-400 max-w-md">Registre deudas, abonos y cortes, y reciba alertas de vencimiento con trazabilidad completa de cada operación.</p>
        </div>
        <p className="text-xs text-slate-500">Universidad de Guayaquil - Carrera de Software</p>
      </div>
      <div className="flex-1 flex items-center justify-center p-6">
        <form onSubmit={enviar} className="w-full max-w-md bg-white rounded-3xl border border-slate-200 shadow-sm p-8 md:p-10">
          <h2 className="text-2xl font-bold text-slate-800">Iniciar sesión</h2>
          <p className="text-slate-500 text-sm mt-1">Ingrese sus credenciales para continuar.</p>
          {mensaje && <div role="alert" className="mt-4 p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold">{mensaje}</div>}
          <div className="mt-5 space-y-4">
            <div><label className="block text-xs font-semibold text-slate-700 mb-1">Usuario *</label><input className={INPUT} autoComplete="username" value={username} onChange={(e) => setUsername(e.target.value)} /></div>
            <div><label className="block text-xs font-semibold text-slate-700 mb-1">Contraseña *</label><input type="password" className={INPUT} autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} /></div>
            <button type="submit" disabled={enviando} className="w-full py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl disabled:opacity-60">Ingresar</button>
            <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-100 text-xs text-emerald-900">Las contraseñas son personales e intransferibles. La sesión expira por inactividad.</div>
            {import.meta.env.DEV && <p className="text-[11px] text-slate-400 text-center">Demo: <b>fmoreno</b> / Admin2026! (administrador) - <b>mgomez</b> / Caja2026! (cajero)</p>}
          </div>
        </form>
      </div>
    </div>
  );
}
