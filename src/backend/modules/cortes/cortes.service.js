const db = require('../../config/db');
const HttpError = require('../../utils/httpError');
const { validarFecha } = require('../../utils/validators');
const auditoria = require('../auditoria/auditoria.service');
const clientes = require('../clientes/clientes.service');

const listar = () => clientes.listar({ soloActivos: true });

async function definir(clienteId, fechaCorte, actor) {
  const err = validarFecha(fechaCorte);
  if (err) throw new HttpError(400, 'Complete los campos obligatorios.');

  return db.tx(async (c) => {
    const cliente = await clientes.obtener(clienteId, c);
    const { rows } = await c.query(
      'SELECT id, fecha_otorgamiento, fecha_corte FROM creditos WHERE cliente_id = $1 ORDER BY fecha_otorgamiento DESC, id DESC LIMIT 1 FOR UPDATE',
      [clienteId]
    );
    if (!rows.length) throw new HttpError(409, 'El cliente no tiene un crédito registrado para definir su fecha de corte.');
    if (fechaCorte < rows[0].fecha_otorgamiento) throw new HttpError(400, 'La fecha de corte no puede ser anterior a la fecha de otorgamiento.');
    if (fechaCorte === rows[0].fecha_corte) throw new HttpError(409, 'La fecha de corte ya está registrada para este cliente.');

    await c.query('UPDATE creditos SET fecha_corte = $1 WHERE id = $2', [fechaCorte, rows[0].id]);
    await auditoria.registrar(actor, 'ACTUALIZAR_CORTE', `Corte ${fechaCorte.split('-').reverse().join('/')} para ${cliente.nombre}`, 'Aprobado', c);
    return clientes.obtener(clienteId, c);
  });
}

module.exports = { listar, definir };
