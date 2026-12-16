// Datos de demostracion con fechas relativas al dia de hoy. Solo se ejecuta si no hay usuarios.
const bcrypt = require('bcryptjs');
const db = require('../config/db');
const { hoyISO, sumarDias } = require('../utils/fechas');

const hoy = hoyISO();
const d = (n) => sumarDias(hoy, n);
const ts = (n, hora = '10:00:00') => `${d(n)}T${hora}-05:00`;

const CLIENTES = [
  { ced: '0923481729', nom: 'Carlos Intriago Mendoza', tel: '0991234567', cred: [350, -33, -3, 'Crédito inicial víveres al por mayor'], ab: [[100, -18, 'Efectivo (Caja)', 'Pago en efectivo'], [65, -8, 'Efectivo (Caja)', 'Abono mostrador']] },
  { ced: '0910293847', nom: 'Mariana Delgado Vera', tel: '0984561234', cred: [200, -29, 2, 'Mercadería hogar'], ab: [[135, -13, 'Transferencia Banco Pichincha', 'Transferencia']] },
  { ced: '0938475620', nom: 'Roberto Anchundia Peña', tel: '0978912345', cred: [500, -17, 14, 'Insumos varios'], ab: [[300, -4, 'Transferencia Banco Pichincha', 'Abono 60%']] },
  { ced: '0956781290', nom: 'Elena Zambrano Solís', tel: '0967894512', cred: [420, -20, 10, 'Crédito mercadería'], ab: [[420, -1, 'Efectivo (Caja)', 'Cancelación total en caja']] },
  { ced: '0912398471', nom: 'Jorge Luis Morales', tel: '0951234987', cred: [600, -36, -5, 'Crédito surtido'], ab: [[275, -22, 'Efectivo (Caja)', 'Abono inicial quincena']] },
  { ced: '0981273645', nom: 'Carmen Yagual Quimi', tel: '0943219876', cred: [180, -27, 3, 'Víveres familiares'], ab: [[70, -12, 'DeUna / Depósito', 'Abono parcial']] },
];

async function main() {
  const { rows } = await db.query('SELECT COUNT(*)::int AS n FROM usuarios');
  if (rows[0].n > 0) {
    console.log('La base ya contiene usuarios. No se cargaron datos de demostracion.');
    return;
  }

  await db.tx(async (c) => {
    const admin = (await c.query(
      'INSERT INTO usuarios (username, password_hash, nombre, rol) VALUES ($1,$2,$3,$4) RETURNING id',
      ['fmoreno', await bcrypt.hash('Admin2026!', 10), 'Francisco M.', 'admin']
    )).rows[0].id;
    const cajera = (await c.query(
      'INSERT INTO usuarios (username, password_hash, nombre, rol) VALUES ($1,$2,$3,$4) RETURNING id',
      ['mgomez', await bcrypt.hash('Caja2026!', 10), 'Cajera María', 'cajero']
    )).rows[0].id;

    for (const cl of CLIENTES) {
      const cid = (await c.query(
        'INSERT INTO clientes (cedula, nombre, telefono) VALUES ($1,$2,$3) RETURNING id', [cl.ced, cl.nom, cl.tel]
      )).rows[0].id;
      const [monto, off, corte, detalle] = cl.cred;
      await c.query(
        'INSERT INTO creditos (cliente_id, monto, fecha_otorgamiento, fecha_corte, detalle, usuario_id, created_at) VALUES ($1,$2,$3,$4,$5,$6,$7)',
        [cid, monto, d(off), d(corte), detalle, admin, ts(off, '09:00:00')]
      );
      let saldo = monto;
      for (const [m, dia, metodo, nota] of cl.ab) {
        saldo -= m;
        await c.query(
          'INSERT INTO abonos (cliente_id, monto, metodo, nota, saldo_resultante, usuario_id, created_at) VALUES ($1,$2,$3,$4,$5,$6,$7)',
          [cid, m, metodo, nota, saldo, cajera, ts(dia, '11:30:00')]
        );
      }
    }
  });
  console.log('Datos de demostracion cargados. Usuarios: fmoreno / Admin2026! (administrador), mgomez / Caja2026! (cajero).');
}

main()
  .then(() => db.pool.end())
  .catch((err) => { console.error(err); process.exit(1); });
