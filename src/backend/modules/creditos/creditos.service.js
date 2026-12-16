const db = require('../../config/db');
const HttpError = require('../../utils/httpError');
const { redondear } = require('../../services/saldos/saldos');
const { validarMonto, validarFecha, primerError } = require('../../utils/validators');
const auditoria = require('../auditoria/auditoria.service');
const clientes = require('../clientes/clientes.service');

async function registrar({ clienteId, monto, fechaOtorgamiento, fechaCorte, detalle }, actor) {
  const err = primerError(validarMonto(monto), validarFecha(fechaOtorgamiento), validarFecha(fechaCorte));
  if (err) throw new HttpError(400, err);
  if (fechaCorte < fechaOtorgamiento) throw new HttpError(400, 'La fecha de corte no puede ser anterior a la fecha de otorgamiento.');

  return db.tx(async (c) => {
    const lock = await c.query('SELECT id, activo FROM clientes WHERE id = $1 FOR UPDATE', [clienteId]);
    if (!lock.rows.length) throw new HttpError(404, 'El cliente seleccionado no existe.');
    if (!lock.rows[0].activo) throw new HttpError(409, 'El cliente está inactivo y no puede recibir créditos.');

    const m = redondear(monto);
    await c.query(
      'INSERT INTO creditos (cliente_id, monto, fecha_otorgamiento, fecha_corte, detalle, usuario_id) VALUES ($1,$2,$3,$4,$5,$6)',
      [clienteId, m, fechaOtorgamiento, fechaCorte, (detalle || '').trim().slice(0, 300) || null, actor.usuarioId]
    );
    const cliente = await clientes.obtener(clienteId, c);
    await auditoria.registrar(actor, 'AUTORIZAR_CREDITO', `Apertura de crédito $${m.toFixed(2)} a ${cliente.nombre}`, 'Aprobado', c);
    return cliente;
  });
}

module.exports = { registrar };
