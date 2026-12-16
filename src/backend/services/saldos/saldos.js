const { diasEntre } = require('../../utils/fechas');
const { VENTANA_POR_VENCER } = require('../../utils/constantes');

const redondear = (n) => Math.round((Number(n) + Number.EPSILON) * 100) / 100;

// Saldo pendiente = deuda inicial - abonos vigentes (nunca negativo)
const calcularSaldo = (deuda, abonado) => Math.max(0, redondear(deuda - abonado));

function calcularEstado({ saldo, fechaCorte }, hoy, ventana = VENTANA_POR_VENCER) {
  if (!(saldo > 0) || !fechaCorte) return 'al-dia';
  const d = diasEntre(fechaCorte, hoy);
  if (d < 0) return 'vencido';
  if (d <= ventana) return 'por-vencer';
  return 'al-dia';
}

// Convierte una fila agregada de la BD en el resumen consolidado del cliente
function resumirCliente(row, hoy) {
  const saldo = calcularSaldo(row.deuda_inicial, row.total_abonado);
  const fechaCorte = row.fecha_corte || null;
  return {
    id: row.id,
    cedula: row.cedula,
    nombre: row.nombre,
    telefono: row.telefono,
    direccion: row.direccion || '',
    correo: row.correo || '',
    activo: row.activo,
    deudaInicial: redondear(row.deuda_inicial),
    totalAbonado: redondear(row.total_abonado),
    saldo,
    fechaOtorgamiento: row.fecha_otorgamiento || null,
    fechaCorte,
    estado: calcularEstado({ saldo, fechaCorte }, hoy),
    diasParaCorte: fechaCorte ? diasEntre(fechaCorte, hoy) : null,
  };
}

function validarAbono(saldo, monto) {
  if (!(monto > 0)) return 'El monto debe ser mayor a cero.';
  if (monto > saldo + 1e-9) return 'El monto del abono no puede ser mayor al saldo pendiente.';
  return null;
}

// Linea de tiempo con saldo corrido: creditos suman, abonos restan, anulaciones suman.
function construirMovimientos(creditos, abonos) {
  const eventos = [];
  creditos.forEach((c) =>
    eventos.push({ tipo: 'credito', monto: Number(c.monto), ts: new Date(c.created_at).getTime(), fecha: c.created_at, usuario: c.usuario, nota: c.detalle || 'Apertura de crédito' })
  );
  abonos.forEach((a) => {
    eventos.push({ tipo: 'abono', monto: Number(a.monto), ts: new Date(a.created_at).getTime(), fecha: a.created_at, usuario: a.usuario, nota: `${a.metodo} - ${a.nota || 'Abono a capital'}` });
    if (a.anulado && a.anulado_en) {
      eventos.push({ tipo: 'anulacion', monto: Number(a.monto), ts: new Date(a.anulado_en).getTime(), fecha: a.anulado_en, usuario: a.usuario_anulacion || a.usuario, nota: `Anulación de ABN-${a.numero}` });
    }
  });

  eventos.sort((x, y) => x.ts - y.ts);

  let saldo = 0;
  return eventos.map(({ ts: _ts, ...e }) => {
    saldo = redondear(e.tipo === 'abono' ? saldo - e.monto : saldo + e.monto);
    return { ...e, saldo };
  });
}

module.exports = { redondear, calcularSaldo, calcularEstado, resumirCliente, validarAbono, construirMovimientos };
