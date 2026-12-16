const db = require('../../config/db');
const config = require('../../config/env');
const HttpError = require('../../utils/httpError');
const { hoyISO, anioEn } = require('../../utils/fechas');
const { METODOS_PAGO } = require('../../utils/constantes');
const { redondear, validarAbono } = require('../../services/saldos/saldos');
const { validarMonto } = require('../../utils/validators');
const auditoria = require('../auditoria/auditoria.service');
const clientes = require('../clientes/clientes.service');

const SELECT = `
  SELECT a.id, a.numero, a.cliente_id, cl.nombre AS cliente, cl.cedula, a.monto, a.metodo, a.nota,
         a.saldo_resultante, a.created_at, a.anulado, a.anulado_en, u.nombre AS usuario
    FROM abonos a
    JOIN clientes cl ON cl.id = a.cliente_id
    LEFT JOIN usuarios u ON u.id = a.usuario_id`;

function mapear(r) {
  return {
    id: r.id,
    codigo: `ABN-${r.numero}`,
    comprobante: `REC-${anioEn(r.created_at)}-${String(r.numero - 1000).padStart(4, '0')}`,
    clienteId: r.cliente_id,
    cliente: r.cliente,
    cedula: r.cedula,
    monto: r.monto,
    metodo: r.metodo,
    nota: r.nota || '',
    saldoResultante: r.saldo_resultante,
    fecha: r.created_at,
    anulado: r.anulado,
    usuario: r.usuario || '-',
  };
}

async function totalHoy(exec = db) {
  const { rows } = await exec.query(
    `SELECT COUNT(*)::int AS cantidad, COALESCE(SUM(monto), 0) AS total
       FROM abonos WHERE NOT anulado AND (created_at AT TIME ZONE $1)::date = $2::date`,
    [config.tz, hoyISO()]
  );
  return { cantidad: rows[0].cantidad, total: Number(rows[0].total) };
}

async function listar(q = '') {
  const params = [];
  let where = '';
  if (q) {
    params.push(`%${q}%`);
    where = `WHERE (cl.nombre ILIKE $1 OR cl.cedula LIKE $1 OR ('ABN-' || a.numero) ILIKE $1
              OR ('REC-' || to_char(a.created_at, 'YYYY') || '-' || lpad((a.numero - 1000)::text, 4, '0')) ILIKE $1)`;
  }
  const { rows } = await db.query(`${SELECT} ${where} ORDER BY a.created_at DESC, a.id DESC LIMIT 500`, params);
  return { items: rows.map(mapear), hoy: await totalHoy() };
}

async function comprobante(id) {
  const { rows } = await db.query(`${SELECT} WHERE a.id = $1`, [id]);
  if (!rows.length) throw new HttpError(404, 'El abono no existe.');
  const abono = mapear(rows[0]);
  const cliente = await clientes.obtener(abono.clienteId);
  return { abono, saldoAnterior: redondear(abono.saldoResultante + abono.monto), nuevoSaldo: abono.saldoResultante, fechaCorte: cliente.fechaCorte };
}

async function registrar({ clienteId, monto, metodo, nota }, actor) {
  const errMonto = validarMonto(monto);
  if (errMonto) throw new HttpError(400, errMonto);
  if (!METODOS_PAGO.includes(metodo)) throw new HttpError(400, 'Seleccione una forma de pago válida.');

  return db.tx(async (c) => {
    const lock = await c.query('SELECT id, activo FROM clientes WHERE id = $1 FOR UPDATE', [clienteId]);
    if (!lock.rows.length) throw new HttpError(404, 'El cliente seleccionado no existe.');
    if (!lock.rows[0].activo) throw new HttpError(409, 'El cliente está inactivo.');

    const cliente = await clientes.obtener(clienteId, c);
    const m = redondear(monto);
    const err = validarAbono(cliente.saldo, m);
    if (err) throw new HttpError(400, err);

    const nuevoSaldo = redondear(cliente.saldo - m);
    const ins = await c.query(
      'INSERT INTO abonos (cliente_id, monto, metodo, nota, saldo_resultante, usuario_id) VALUES ($1,$2,$3,$4,$5,$6) RETURNING id',
      [clienteId, m, metodo, (nota || '').trim().slice(0, 200) || null, nuevoSaldo, actor.usuarioId]
    );
    const { rows } = await c.query(`${SELECT} WHERE a.id = $1`, [ins.rows[0].id]);
    const abono = mapear(rows[0]);
    await auditoria.registrar(actor, 'REGISTRO_ABONO', `Abono $${m.toFixed(2)} a ${cliente.nombre} (${abono.codigo})`, 'Verificado', c);
    return { abono, saldoAnterior: cliente.saldo, nuevoSaldo, fechaCorte: cliente.fechaCorte };
  });
}

async function anular(id, actor) {
  return db.tx(async (c) => {
    const { rows } = await c.query('SELECT id, numero, monto, anulado, cliente_id FROM abonos WHERE id = $1 FOR UPDATE', [id]);
    if (!rows.length) throw new HttpError(404, 'El abono no existe.');
    if (rows[0].anulado) throw new HttpError(409, 'El abono ya fue anulado.');

    await c.query('UPDATE abonos SET anulado = TRUE, anulado_en = now(), anulado_por = $1 WHERE id = $2', [actor.usuarioId, id]);
    const cliente = await clientes.obtener(rows[0].cliente_id, c);
    await auditoria.registrar(actor, 'ANULAR_ABONO', `Anulación ABN-${rows[0].numero} de $${rows[0].monto.toFixed(2)} a ${cliente.nombre}`, 'Anulado', c);
    return { ok: true, saldo: cliente.saldo };
  });
}

module.exports = { listar, comprobante, registrar, anular, totalHoy };
