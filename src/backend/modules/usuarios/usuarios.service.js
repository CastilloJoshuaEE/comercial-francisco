const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const db = require('../../config/db');
const HttpError = require('../../utils/httpError');
const { ROLES } = require('../../utils/constantes');
const { validarUsername, validarPassword, primerError } = require('../../utils/validators');
const auditoria = require('../auditoria/auditoria.service');

const mapear = (u) => ({ id: u.id, username: u.username, nombre: u.nombre, rol: u.rol, rolNombre: ROLES[u.rol], activo: u.activo });

async function listar() {
  const { rows } = await db.query('SELECT id, username, nombre, rol, activo FROM usuarios ORDER BY username');
  return rows.map(mapear);
}

async function crear({ username, nombre, rol, password }, actor) {
  const err = primerError(validarUsername(username), !nombre || !String(nombre).trim() ? 'Complete los campos obligatorios.' : null,
    !ROLES[rol] ? 'Seleccione un rol válido.' : null, validarPassword(password));
  if (err) throw new HttpError(400, err);
  const hash = await bcrypt.hash(password, 10);
  try {
    const { rows } = await db.query(
      'INSERT INTO usuarios (username, password_hash, nombre, rol) VALUES ($1,$2,$3,$4) RETURNING id, username, nombre, rol, activo',
      [username.trim(), hash, nombre.trim(), rol]
    );
    await auditoria.registrar(actor, 'CREAR_USUARIO', `Usuario ${username} (${ROLES[rol]})`, 'Aprobado');
    return mapear(rows[0]);
  } catch (e) {
    if (e.code === '23505') throw new HttpError(409, 'El nombre de usuario ya existe.');
    throw e;
  }
}

async function restablecerClave(id, actor) {
  const temporal = `Tmp-${crypto.randomBytes(5).toString('hex')}`;
  const hash = await bcrypt.hash(temporal, 10);
  const { rows } = await db.query('UPDATE usuarios SET password_hash = $1 WHERE id = $2 RETURNING username', [hash, id]);
  if (!rows.length) throw new HttpError(404, 'El usuario no existe.');
  await auditoria.registrar(actor, 'RESTABLECER_CLAVE', `Usuario ${rows[0].username}`, 'Aprobado');
  return { username: rows[0].username, claveTemporal: temporal };
}

async function cambiarEstado(id, activo, actor) {
  if (id === actor.usuarioId) throw new HttpError(400, 'No puede desactivar su propio usuario.');
  const { rows } = await db.query('UPDATE usuarios SET activo = $1 WHERE id = $2 RETURNING id, username, nombre, rol, activo', [Boolean(activo), id]);
  if (!rows.length) throw new HttpError(404, 'El usuario no existe.');
  await auditoria.registrar(actor, activo ? 'ACTIVAR_USUARIO' : 'DESACTIVAR_USUARIO', `Usuario ${rows[0].username}`, 'Aprobado');
  return mapear(rows[0]);
}

module.exports = { listar, crear, restablecerClave, cambiarEstado };
