import { useCallback, useState } from 'react';
import { NavLink, Outlet, useLocation } from 'react-router-dom';
import { Banknote, CalendarClock, CircleHelp, KeyRound, LayoutDashboard, LogOut, Menu, ShieldCheck, UserCog, Users } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { fd, hoyISO } from '../utils/format.js';
import AyudaModal from './AyudaModal.jsx';
import CambiarClaveModal from './CambiarClaveModal.jsx';
import Campana from './Campana.jsx';

const NAV = [
  { to: '/', texto: 'Resumen de Cartera', icono: LayoutDashboard, titulo: 'Resumen General de Cartera' },
  { to: '/clientes', texto: 'Clientes y Deudas', icono: Users, titulo: 'Clientes y Créditos Otorgados' },
  { to: '/abonos', texto: 'Registro de Abonos', icono: Banknote, titulo: 'Registro y Movimientos de Abonos' },
  { to: '/cortes', texto: 'Cortes y Vencimientos', icono: CalendarClock, titulo: 'Cortes y Notificaciones Preventivas', badge: true },
  { to: '/auditoria', texto: 'Auditoría y Bitácora', icono: ShieldCheck, titulo: 'Auditoría y Bitácora', admin: true },
  { to: '/usuarios', texto: 'Usuarios y Roles', icono: UserCog, titulo: 'Usuarios y Roles', admin: true },
];

const DESCRIPCION = {
  admin: 'Acceso total: autorizar créditos, registrar y anular abonos, y auditar cambios.',
  cajero: 'Operativo: registrar clientes y abonos, consultar saldos, cortes y alertas.',
};

export default function Layout() {
  const { user, esAdmin, logout } = useAuth();
  const { pathname } = useLocation();
  const [menu, setMenu] = useState(false);
  const [ayuda, setAyuda] = useState(false);
  const [clave, setClave] = useState(false);
  const [cantidad, setCantidad] = useState(0);
  const onCantidad = useCallback((n) => setCantidad(n), []);

  const actual = NAV.find((n) => n.to === pathname) || NAV[0];
  const iniciales = user.nombre.split(' ').map((w) => w[0]).slice(0, 2).join('').toUpperCase();

  return (
    <div className="min-h-screen flex flex-col md:flex-row overflow-hidden h-screen">
      <div className="md:hidden bg-slate-900 text-white p-4 flex items-center justify-between z-20">
        <div className="flex items-center space-x-2">
          <div className="w-8 h-8 rounded-lg bg-emerald-500 flex items-center justify-center font-bold shadow-md">CF</div>
          <span className="font-bold tracking-tight text-base">Comercial Francisco</span>
        </div>
        <button onClick={() => setMenu((v) => !v)} className="p-2 text-slate-400 hover:text-white" aria-label="Menú"><Menu className="w-6 h-6" /></button>
      </div>

      <aside className={`fixed md:static inset-y-0 left-0 transform ${menu ? '' : '-translate-x-full'} md:translate-x-0 transition-transform duration-200 w-64 bg-slate-900 text-slate-300 flex flex-col justify-between z-30 shadow-xl md:shadow-none`}>
        <div>
          <div className="p-6 border-b border-slate-800 hidden md:flex items-center space-x-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-emerald-600 to-teal-400 flex items-center justify-center font-bold text-white shadow-lg">CF</div>
            <div>
              <h1 className="text-white font-bold leading-none text-base tracking-tight">Comercial Francisco</h1>
              <span className="text-xs text-emerald-400 font-medium">Control de Créditos v1.0</span>
            </div>
          </div>
          <nav className="mt-4 px-3 space-y-1">
            {NAV.filter((n) => !n.admin || esAdmin).map(({ to, texto, icono: Icono, badge }) => (
              <NavLink key={to} to={to} end={to === '/'} onClick={() => setMenu(false)}
                className={({ isActive }) => `flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors ${isActive ? 'bg-emerald-600/10 text-emerald-400' : 'text-slate-400 hover:bg-slate-800 hover:text-white'}`}>
                <Icono className="w-4 h-4" />
                <div className="flex items-center justify-between w-full">
                  <span>{texto}</span>
                  {badge && cantidad > 0 && <span className="bg-amber-500/20 text-amber-300 text-[10px] font-semibold px-1.5 py-0.5 rounded-full">{cantidad}</span>}
                </div>
              </NavLink>
            ))}
          </nav>
        </div>
        <div className="p-4 border-t border-slate-800">
          <div className="bg-slate-800/60 p-3 rounded-xl border border-slate-700/60 text-xs">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-slate-400 font-medium">Permisos activos:</span>
              <span className="font-semibold text-emerald-400 bg-emerald-950/80 px-2 py-0.5 rounded border border-emerald-800/60">{user.rolNombre}</span>
            </div>
            <p className="text-slate-400 leading-relaxed text-[11px]">{DESCRIPCION[user.rol]}</p>
          </div>
        </div>
      </aside>

      <div className="flex-1 flex flex-col h-screen overflow-hidden">
        <header className="h-16 bg-white border-b border-slate-200 px-4 md:px-8 flex items-center justify-between shrink-0 shadow-sm z-10">
          <div className="flex items-center gap-4">
            <h2 className="text-lg font-bold text-slate-800">{actual.titulo}</h2>
            <span className="hidden sm:inline-flex px-2.5 py-1 rounded-full text-xs font-medium bg-slate-100 text-slate-600 border border-slate-200">Hoy: {fd(hoyISO())}</span>
          </div>
          <div className="flex items-center gap-2 md:gap-3">
            <Campana onCantidad={onCantidad} />
            <button onClick={() => setAyuda(true)} className="p-2 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-lg" title="Ayuda de esta pantalla"><CircleHelp className="w-5 h-5" /></button>
            <button onClick={() => setClave(true)} className="p-2 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-lg" title="Cambiar contraseña"><KeyRound className="w-5 h-5" /></button>
            <button onClick={() => logout()} className="p-2 text-slate-500 hover:text-rose-600 hover:bg-rose-50 rounded-lg" title="Cerrar sesión"><LogOut className="w-5 h-5" /></button>
            <div className="flex items-center gap-2.5 pl-3 border-l border-slate-200">
              <div className="w-8 h-8 rounded-full bg-emerald-600 text-white font-bold text-xs flex items-center justify-center">{iniciales}</div>
              <div className="hidden lg:block text-left">
                <p className="text-xs font-bold text-slate-800 leading-tight">{user.nombre}</p>
                <p className="text-[10px] text-slate-500 font-medium leading-none">{user.rolNombre}</p>
              </div>
            </div>
          </div>
        </header>
        <main className="flex-1 overflow-y-auto p-4 md:p-8 space-y-6"><Outlet /></main>
      </div>

      {ayuda && <AyudaModal ruta={pathname} onClose={() => setAyuda(false)} />}
      {clave && <CambiarClaveModal onClose={() => setClave(false)} />}
    </div>
  );
}
