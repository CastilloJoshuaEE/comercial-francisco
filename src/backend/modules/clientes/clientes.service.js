const db = require('../../config/db');
const HttpError = require('../../utils/httpError');
const { hoyISO } = require('../../utils/fechas');
const { resumirCliente, construirMovimientos } = require('../../services/saldos/saldos');
const { validarCedula, validarTelefono, validarCorreo, primerError } = require('../../utils/validators');
const auditoria = require('../auditoria/auditoria.service');

const SELECT_RESUMEN = `
  SELECT c.id, c.cedula, c.nombre, c.telefono, c.direccion, c.correo, c.activo,
         COALESCE(cr.deuda, 0)    AS deuda_inicial,
         COALESCE(ab.abonado, 0)  AS total_abonado,
         lc.fecha_corte, lc.fecha_otorgamiento
    FROM clientes c
    LEFT JOIN (SELECT cliente_id, SUM(monto) AS deuda FROM creditos GROUP BY cliente_id) cr ON cr.cliente_id = c.id
    LEFT JOIN (SELECT cliente_id, SUM(monto) AS abonado FROM abonos WHERE NOT anulado GROUP BY cliente_id) ab ON ab.cliente_id = c.id
    LEFT JOIN LATERAL (
      SELECT fecha_corte, fecha_otorgamiento FROM creditos
       WHERE cliente_id = c.id ORDER BY fecha_otorgamiento DESC, id DESC LIMIT 1
    ) lc ON TRUE`;

async function listar({ q = '', soloActivos = false } = {}, exec = db) {
  const params = [];
  const where = [];
  if (q) {
    params.push(`%${q}%`);
    where.push(`(c.nombre ILIKE $${params.length} OR c.cedula LIKE $${params.length})`);
  }
  if (soloActivos) where.push('c.activo');
  const sql = `${SELECT_RESUMEN} ${where.length ? `WHERE ${where.join(' AND ')}` : ''} ORDER BY c.nombre`;
  const { rows } = await exec.query(sql, params);
  const hoy = hoyISO();
  return rows.map((r) => resumirCliente(r, hoy));
}

async function obtener(id, exec = db) {
  const { rows } = await exec.query(`${SELECT_RESUMEN} WHERE c.id = $1`, [id]);
  if (!rows.length) throw new HttpError(404, 'El cliente seleccionado no existe.');
  return resumirCliente(rows[0], hoyISO());
}

function validarDatos(d) {
  if (!d.nombre || !String(d.nombre).trim() || !d.telefono || !d.cedula) return 'Complete los campos obligatorios.';
  return primerError(validarCedula(d.cedula), validarTelefono(d.telefono), validarCorreo(d.correo));
}

const limpiar = (d) => [
  String(d.cedula).trim(), String(d.nombre).trim(), String(d.telefono).trim(),
  (d.direccion || '').trim() || null, (d.correo || '').trim() || null,
];

async function crear(datos, actor) {
  const err = validarDatos(datos);
  if (err) throw new HttpError(400, err);
  return db.tx(async (c) => {
    try {
      const { rows } = await c.query(
        'INSERT INTO clientes (cedula, nombre, telefono, direccion, correo) VALUES ($1,$2,$3,$4,$5) RETURNING id',
        limpiar(datos)
      );
      await auditoria.registrar(actor, 'REGISTRO_CLIENTE', `${datos.nombre} (${datos.cedula})`, 'Verificado', c);
      return obtener(rows[0].id, c);
    } catch (e) {
      if (e.code === '23505') throw new HttpError(409, 'El cliente ya existe. Verifique la cédula ingresada.');
      throw e;
    }
  });
}

async function actualizar(id, datos, actor) {
  const err = validarDatos(datos);
  if (err) throw new HttpError(400, err);
  return db.tx(async (c) => {
    await obtener(id, c);
    try {
      await c.query('UPDATE clientes SET cedula=$1, nombre=$2, telefono=$3, direccion=$4, correo=$5 WHERE id=$6', [...limpiar(datos), id]);
    } catch (e) {
      if (e.code === '23505') throw new HttpError(409, 'El cliente ya existe. Verifique la cédula ingresada.');
      throw e;
    }
    await auditoria.registrar(actor, 'EDITAR_CLIENTE', `${datos.nombre} (${datos.cedula})`, 'Verificado', c);
    return obtener(id, c);
  });
}

async function cambiarEstado(id, { activo, autorizar }, actor) {
  return db.tx(async (c) => {
    const cli = await obtener(id, c);
    if (activo === false && cli.saldo > 0 && !autorizar) {
      throw new HttpError(409, 'El cliente tiene deudas activas y no puede desactivarse sin autorización.', 'DEUDA_ACTIVA');
    }
    await c.query('UPDATE clientes SET activo = $1 WHERE id = $2', [Boolean(activo), id]);
    await auditoria.registrar(actor, activo ? 'REACTIVAR_CLIENTE' : 'DESACTIVAR_CLIENTE', cli.nombre, 'Aprobado', c);
    return obtener(id, c);
  });
}

async function historial(id, actor) {
  const cliente = await obtener(id);
  const creditos = await db.query(
    'SELECT cr.monto, cr.detalle, cr.created_at, u.nombre AS usuario FROM creditos cr LEFT JOIN usuarios u ON u.id = cr.usuario_id WHERE cr.cliente_id = $1',
    [id]
  );
  const abonos = await db.query(
    `SELECT a.numero, a.monto, a.metodo, a.nota, a.created_at, a.anulado, a.anulado_en,
            u.nombre AS usuario, ua.nombre AS usuario_anulacion
       FROM abonos a
       LEFT JOIN usuarios u  ON u.id  = a.usuario_id
       LEFT JOIN usuarios ua ON ua.id = a.anulado_por
      WHERE a.cliente_id = $1`,
    [id]
  );
  await auditoria.registrar(actor, 'CONSULTA_SALDO', `Revisión de estado de cuenta de ${cliente.nombre}`, 'Consulta');
  return { cliente, movimientos: construirMovimientos(creditos.rows, abonos.rows) };
}

module.exports = { listar, obtener, crear, actualizar, cambiarEstado, historial };
