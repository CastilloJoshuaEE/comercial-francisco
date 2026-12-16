import http from './http.js';

const d = (p) => p.then((r) => r.data);

export const authApi = {
  login: (username, password) => d(http.post('/auth/login', { username, password })),
  cambiarClave: (actual, nueva) => d(http.post('/auth/cambiar-clave', { actual, nueva })),
};

export const dashboardApi = { resumen: () => d(http.get('/dashboard')) };

export const clientesApi = {
  listar: (params = {}) => d(http.get('/clientes', { params })),
  crear: (data) => d(http.post('/clientes', data)),
  actualizar: (id, data) => d(http.put(`/clientes/${id}`, data)),
  cambiarEstado: (id, data) => d(http.patch(`/clientes/${id}/estado`, data)),
  historial: (id) => d(http.get(`/clientes/${id}/historial`)),
};

export const creditosApi = { registrar: (data) => d(http.post('/creditos', data)) };

export const abonosApi = {
  listar: (q) => d(http.get('/abonos', { params: { q } })),
  registrar: (data) => d(http.post('/abonos', data)),
  comprobante: (id) => d(http.get(`/abonos/${id}/comprobante`)),
  anular: (id) => d(http.post(`/abonos/${id}/anular`)),
};

export const cortesApi = {
  listar: () => d(http.get('/cortes')),
  definir: (clienteId, fechaCorte) => d(http.put(`/cortes/${clienteId}`, { fechaCorte })),
};

export const notificacionesApi = {
  config: () => d(http.get('/notificaciones/config')),
  guardarConfig: (data) => d(http.put('/notificaciones/config', data)),
  alertas: () => d(http.get('/notificaciones/alertas')),
};

export const auditoriaApi = { listar: () => d(http.get('/auditoria')) };

export const usuariosApi = {
  listar: () => d(http.get('/usuarios')),
  crear: (data) => d(http.post('/usuarios', data)),
  restablecerClave: (id) => d(http.post(`/usuarios/${id}/restablecer-clave`)),
  cambiarEstado: (id, activo) => d(http.patch(`/usuarios/${id}/estado`, { activo })),
};
