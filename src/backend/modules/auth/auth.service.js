const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const config = require('../../config/env');
const db = require('../../config/db');
const HttpError = require('../../utils/httpError');
const { ROLES } = require('../../utils/constantes');
const { validarPassword } = require('../../utils/validators');
const auditoria = require('../auditoria/auditoria.service');

const publico = (u) => ({ id: u.id, username: u.username, nombre: u.nombre, rol: u.rol, rolNombre: ROLES[u.rol] });

async function login(username, password, ip) {
  if (!username || !password) throw new HttpError(400, 'Complete los campos obligatorios.');

  const { rows } = await db.query('SELECT * FROM usuarios WHERE username = $1', [String(username).trim()]);
  const u = rows[0];
  const ok = u && u.activo && (await bcrypt.compare(password, u.password_hash));

  if (!ok) {
    await auditoria.registrar(
      { usuarioId: u ? u.id : null, nombre: String(username).slice(0, 80), rol: u ? ROLES[u.rol] : 'Desconocido', ip: auditoria.limpiarIp(ip) },
      'INICIO_SESION_FALLIDO', `Intento fallido para el usuario ${String(username).slice(0, 40)}`, 'Rechazado'
    );
    throw new HttpError(401, 'Usuario o contraseña incorrectos.');
  }

  const token = jwt.sign({ sub: u.id, rol: u.rol }, config.jwt.secret, { expiresIn: config.jwt.expiresIn });
  await auditoria.registrar({ usuarioId: u.id, nombre: u.nombre, rol: ROLES[u.rol], ip: auditoria.limpiarIp(ip) }, 'INICIO_SESION', `Ingreso de ${u.username}`);
  return { token, user: publico(u) };
}

async function cambiarClave(usuario, actual, nueva, actor) {
  const err = validarPassword(nueva);
  if (err) throw new HttpError(400, err);

  const { rows } = await db.query('SELECT password_hash FROM usuarios WHERE id = $1', [usuario.id]);
  if (!rows.length || !(await bcrypt.compare(actual || '', rows[0].password_hash))) {
    throw new HttpError(400, 'La contraseña actual no es correcta.');
  }
  const hash = await bcrypt.hash(nueva, 10);
  await db.query('UPDATE usuarios SET password_hash = $1 WHERE id = $2', [hash, usuario.id]);
  await auditoria.registrar(actor, 'CAMBIAR_CLAVE', `Cambio de contraseña de ${usuario.username}`, 'Aprobado');
}

module.exports = { login, cambiarClave, publico };
