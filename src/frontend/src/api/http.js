import axios from 'axios';

const http = axios.create({ baseURL: import.meta.env.VITE_API_URL || '/api' });

let alNoAutorizado = () => {};
export const setUnauthorizedHandler = (fn) => { alNoAutorizado = fn; };

http.interceptors.request.use((cfg) => {
  const token = sessionStorage.getItem('cf_token');
  if (token) cfg.headers.Authorization = `Bearer ${token}`;
  return cfg;
});

http.interceptors.response.use(
  (r) => r,
  (err) => {
    const esLogin = err.config && err.config.url && err.config.url.includes('/auth/login');
    if (err.response && err.response.status === 401 && !esLogin) alNoAutorizado();
    return Promise.reject(err);
  }
);

export const msgError = (err) => {
  if (err.response && err.response.data && err.response.data.error) return err.response.data.error;
  if (err.request && !err.response) return 'No se pudo conectar con el servidor. Verifique su conexión.';
  return 'Ha ocurrido un error inesperado. Intente nuevamente.';
};

export const codigoError = (err) => (err.response && err.response.data ? err.response.data.code : undefined);

export default http;
