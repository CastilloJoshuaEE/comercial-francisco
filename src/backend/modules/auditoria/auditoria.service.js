const db = require('../../config/db');
const { ROLES } = require('../../utils/constantes');

const limpiarIp = (ip) => String(ip || '').replace(/^::ffff:/, '') || null;

// Construye el actor (quien realiza la operacion) a partir de la solicitud
function actorDe(req) {
  return { usuarioId: req.usuario.id, nombre: req.usuario.nombre, rol: ROLES[req.usuario.rol], ip: limpiarIp(req.ip) };
}

// exec puede ser el pool (db) o un cliente de transaccion
async function registrar(actor, accion, detalle, estado = 'Verificado', exec = db) {
  await exec.query(
    'INSERT INTO auditoria (usuario_id, usuario, rol, accion, detalle, ip, estado) VALUES ($1,$2,$3,$4,$5,$6,$7)',
    [actor.usuarioId || null, actor.nombre, actor.rol, accion, String(detalle).slice(0, 400), actor.ip, estado]
  );
}

async function listar(limite = 500) {
  const { rows } = await db.query(
    'SELECT id, fecha, usuario, rol, accion, detalle, ip, estado FROM auditoria ORDER BY fecha DESC, id DESC LIMIT $1',
    [limite]
  );
  return rows;
}

module.exports = { actorDe, registrar, listar, limpiarIp };
