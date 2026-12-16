import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { authApi } from '../api/services.js';
import { setUnauthorizedHandler } from '../api/http.js';

const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

const INACTIVIDAD_MS = 5 * 60 * 1000;

const leerUsuario = () => {
  try { return JSON.parse(sessionStorage.getItem('cf_user')); } catch (_e) { return null; }
};

export function AuthProvider({ children }) {
  const [user, setUser] = useState(leerUsuario);
  const [aviso, setAviso] = useState('');
  const idle = useRef();

  const logout = useCallback((mensaje = '') => {
    sessionStorage.removeItem('cf_token');
    sessionStorage.removeItem('cf_user');
    setUser(null);
    setAviso(typeof mensaje === 'string' ? mensaje : '');
  }, []);

  const login = useCallback(async (username, password) => {
    const data = await authApi.login(username, password);
    sessionStorage.setItem('cf_token', data.token);
    sessionStorage.setItem('cf_user', JSON.stringify(data.user));
    setAviso('');
    setUser(data.user);
    return data.user;
  }, []);

  useEffect(() => {
    setUnauthorizedHandler(() => logout('Sesión expirada. Vuelva a iniciar sesión.'));
  }, [logout]);

  // Cierre de sesion por inactividad
  useEffect(() => {
    if (!user) return undefined;
    const reiniciar = () => {
      clearTimeout(idle.current);
      idle.current = setTimeout(() => logout('Sesión expirada por inactividad. Vuelva a iniciar sesión.'), INACTIVIDAD_MS);
    };
    const eventos = ['click', 'keydown', 'mousemove'];
    eventos.forEach((e) => document.addEventListener(e, reiniciar));
    reiniciar();
    return () => {
      clearTimeout(idle.current);
      eventos.forEach((e) => document.removeEventListener(e, reiniciar));
    };
  }, [user, logout]);

  const valor = useMemo(() => ({ user, aviso, login, logout, esAdmin: user?.rol === 'admin' }), [user, aviso, login, logout]);
  return <AuthContext.Provider value={valor}>{children}</AuthContext.Provider>;
}
