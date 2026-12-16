import { useEffect, useState } from 'react';
import { usuariosApi } from '../api/services.js';
import { msgError } from '../api/http.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useData } from '../context/DataContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { BTN, BTN_PRIMARIO, Campo, INPUT, Modal, TD, TH, Tarjeta } from '../components/ui.jsx';

const PERMISOS = [
  ['Panel principal', 'Sí', 'Sí'],
  ['Clientes', 'Registrar, consultar, editar y desactivar', 'Registrar y consultar'],
  ['Deudas', 'Registrar crédito y consultar saldo', 'Consultar saldo'],
  ['Abonos', 'Registrar, consultar historial y anular', 'Registrar y consultar historial'],
  ['Cortes', 'Gestionar fechas y consultar saldos', 'Consultar'],
  ['Notificaciones', 'Configurar anticipación y consultar alertas', 'Consultar alertas'],
  ['Usuarios y roles', 'Sí', 'No'],
  ['Bitácora de auditoría', 'Sí', 'No'],
];

function UsuarioModal({ onClose, onSaved }) {
  const toast = useToast();
  const [f, setF] = useState({ username: '', nombre: '', rol: 'cajero', password: '' });
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  const guardar = async () => {
    if (!f.username.trim() || !f.nombre.trim() || !f.password) return toast('Complete los campos obligatorios.', 'error');
    try {
      await usuariosApi.crear(f);
      toast(`Usuario ${f.username} creado.`);
      onSaved();
    } catch (e) { toast(msgError(e), 'error'); }
  };

  return (
    <Modal titulo="Nuevo usuario" subtitulo="Acceso del personal al sistema" onClose={onClose}
      pie={<><button className={`${BTN} !px-4 !py-2`} onClick={onClose}>Cancelar</button><button className={BTN_PRIMARIO} onClick={guardar}>Crear usuario</button></>}>
      <Campo etiqueta="Usuario" requerido><input className={INPUT} value={f.username} onChange={set('username')} autoComplete="off" /></Campo>
      <Campo etiqueta="Nombre" requerido><input className={INPUT} value={f.nombre} onChange={set('nombre')} /></Campo>
      <Campo etiqueta="Rol" requerido>
        <select className={INPUT} value={f.rol} onChange={set('rol')}><option value="cajero">Cajero u operador</option><option value="admin">Administrador</option></select>
      </Campo>
      <Campo etiqueta="Contraseña inicial" requerido ayuda="Mínimo 8 caracteres."><input type="password" className={INPUT} value={f.password} onChange={set('password')} autoComplete="new-password" /></Campo>
    </Modal>
  );
}

export default function Usuarios() {
  const toast = useToast();
  const { user } = useAuth();
  const { version, refrescar } = useData();
  const [lista, setLista] = useState([]);
  const [nuevo, setNuevo] = useState(false);
  const [temporal, setTemporal] = useState(null);

  useEffect(() => {
    usuariosApi.listar().then(setLista).catch((e) => toast(msgError(e), 'error'));
  }, [version, toast]);

  const restablecer = async (u) => {
    try { setTemporal(await usuariosApi.restablecerClave(u.id)); refrescar(); } catch (e) { toast(msgError(e), 'error'); }
  };

  const alternar = async (u) => {
    try { await usuariosApi.cambiarEstado(u.id, !u.activo); refrescar(); } catch (e) { toast(msgError(e), 'error'); }
  };

  return (
    <>
      <Tarjeta className="p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div><h3 className="text-base font-bold text-slate-800">Usuarios y permisos</h3><p className="text-xs text-slate-500 mt-1">Gestione el acceso del personal. Las contraseñas olvidadas se restablecen desde aquí.</p></div>
        <button onClick={() => setNuevo(true)} className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-semibold">Nuevo usuario</button>
      </Tarjeta>

      <Tarjeta className="overflow-x-auto">
        <table className="w-full text-left text-xs md:text-sm">
          <thead className="bg-slate-50 text-slate-600 font-semibold border-b border-slate-200 text-[11px]">
            <tr>{['Usuario', 'Nombre', 'Rol', 'Estado'].map((h) => <th key={h} className={TH}>{h}</th>)}<th className={`${TH} text-right`}>Acciones</th></tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {lista.map((u) => (
              <tr key={u.id} className="hover:bg-slate-50">
                <td className={`${TD} font-mono font-bold`}>{u.username}</td>
                <td className={TD}>{u.nombre}</td>
                <td className={TD}>{u.rolNombre}</td>
                <td className={TD}><span className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${u.activo ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-200 text-slate-600'}`}>{u.activo ? 'Activo' : 'Inactivo'}</span></td>
                <td className={`${TD} text-right whitespace-nowrap`}>
                  <button className={BTN} onClick={() => restablecer(u)}>Restablecer contraseña</button>{' '}
                  <button className={BTN} disabled={u.id === user.id} onClick={() => alternar(u)}>{u.activo ? 'Desactivar' : 'Activar'}</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Tarjeta>

      <Tarjeta className="overflow-x-auto">
        <div className="p-4 border-b border-slate-100 font-bold text-sm text-slate-800">Acceso por rol a cada módulo</div>
        <table className="w-full text-left text-xs md:text-sm">
          <thead className="bg-slate-50 text-slate-600 font-semibold border-b border-slate-200 text-[11px]">
            <tr><th className={TH}>Módulo</th><th className={TH}>Administrador</th><th className={TH}>Cajero u operador</th></tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {PERMISOS.map((r) => <tr key={r[0]}><td className="py-2.5 px-4 font-semibold text-slate-800">{r[0]}</td><td className="py-2.5 px-4">{r[1]}</td><td className="py-2.5 px-4">{r[2]}</td></tr>)}
          </tbody>
        </table>
      </Tarjeta>

      {nuevo && <UsuarioModal onClose={() => setNuevo(false)} onSaved={() => { setNuevo(false); refrescar(); }} />}
      {temporal && (
        <Modal titulo="Contraseña restablecida" subtitulo={`Usuario ${temporal.username}`} onClose={() => setTemporal(null)} pie={<button className={`${BTN} !px-4 !py-2`} onClick={() => setTemporal(null)}>Entendido</button>}>
          <p className="text-sm text-slate-600">Entregue esta contraseña temporal al usuario. Solo se muestra una vez; el usuario puede cambiarla desde el icono de llave en la barra superior.</p>
          <p className="font-mono text-lg font-bold text-slate-900 bg-slate-100 rounded-lg p-3 text-center select-all">{temporal.claveTemporal}</p>
        </Modal>
      )}
    </>
  );
}
