// Cada validador devuelve un mensaje de error o null si el valor es correcto.

const validarCedula = (v) => (/^\d{10}$/.test(String(v || '').trim()) ? null : 'La cédula debe tener 10 dígitos numéricos.');

const validarMonto = (v) => {
  if (v === null || v === undefined || v === '') return 'El monto debe ser mayor a cero.';
  const n = Number(v);
  return Number.isFinite(n) && n > 0 ? null : 'El monto debe ser mayor a cero.';
};

const validarFecha = (v) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(v || ''))) return 'Ingrese una fecha válida.';
  const d = new Date(`${v}T00:00:00Z`);
  return Number.isNaN(d.getTime()) || d.toISOString().slice(0, 10) !== v ? 'Ingrese una fecha válida.' : null;
};

const validarDiasAnticipacion = (v) => (/^[1-9]\d*$/.test(String(v).trim()) ? null : 'La anticipación debe ser un número entero mayor a cero.');

const validarTelefono = (v) => (/^\d{7,15}$/.test(String(v || '').trim()) ? null : 'El teléfono debe contener solo dígitos (7 a 15).');

const validarCorreo = (v) => (!v || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(v).trim()) ? null : 'El correo electrónico no es válido.');

const validarPassword = (v) => (typeof v === 'string' && v.length >= 8 ? null : 'La contraseña debe tener al menos 8 caracteres.');

const validarUsername = (v) => (/^[a-zA-Z0-9._-]{3,30}$/.test(String(v || '')) ? null : 'El usuario debe tener de 3 a 30 caracteres (letras, números, punto, guion).');

const primerError = (...errores) => errores.find(Boolean) || null;

module.exports = {
  validarCedula,
  validarMonto,
  validarFecha,
  validarDiasAnticipacion,
  validarTelefono,
  validarCorreo,
  validarPassword,
  validarUsername,
  primerError,
};
