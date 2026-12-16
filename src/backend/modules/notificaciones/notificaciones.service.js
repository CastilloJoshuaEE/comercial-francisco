const db = require('../../config/db');
const HttpError = require('../../utils/httpError');
const { validarDiasAnticipacion } = require('../../utils/validators');
const auditoria = require('../auditoria/auditoria.service');
const clientes = require('../clientes/clientes.service');

async function obtenerConfig() {
  const { rows } = await db.query('SELECT dias, auto, destino FROM config_notificaciones WHERE id = 1');
  return rows[0];
}

async function guardarConfig({ dias, auto, destino }, actor) {
  const err = validarDiasAnticipacion(dias);
  if (err) throw new HttpError(400, err);
  if (!['todos', 'admin'].includes(destino)) throw new HttpError(400, 'Seleccione un destino válido.');

  await db.query('UPDATE config_notificaciones SET dias = $1, auto = $2, destino = $3 WHERE id = 1', [Number(dias), Boolean(auto), destino]);
  await auditoria.registrar(actor, 'CONFIG_NOTIFICACION', `Anticipación de ${Number(dias)} días, generación ${auto ? 'activa' : 'inactiva'}`, 'Aprobado');
  return obtenerConfig();
}

// Regla: clientes con saldo y corte vencido, o dentro de la anticipacion configurada
async function alertas(rol) {
  const cfg = await obtenerConfig();
  if (cfg.destino === 'admin' && rol !== 'admin') return [];
  const lista = await clientes.listar({ soloActivos: true });
  return lista
    .filter((c) => c.saldo > 0 && c.fechaCorte)
    .filter((c) => c.diasParaCorte < 0 || (cfg.auto && c.diasParaCorte <= cfg.dias))
    .sort((a, b) => a.diasParaCorte - b.diasParaCorte)
    .map((c) => ({ clienteId: c.id, nombre: c.nombre, cedula: c.cedula, telefono: c.telefono, saldo: c.saldo, fechaCorte: c.fechaCorte, dias: c.diasParaCorte }));
}

module.exports = { obtenerConfig, guardarConfig, alertas };
