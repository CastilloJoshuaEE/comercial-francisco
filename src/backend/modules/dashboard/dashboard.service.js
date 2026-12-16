const clientes = require('../clientes/clientes.service');
const abonos = require('../abonos/abonos.service');
const { redondear } = require('../../services/saldos/saldos');

const suma = (lista) => redondear(lista.reduce((t, c) => t + c.saldo, 0));

async function resumen() {
  const activos = await clientes.listar({ soloActivos: true });
  const porVencer = activos.filter((c) => c.estado === 'por-vencer');
  const morosos = activos.filter((c) => c.estado === 'vencido');
  const hoy = await abonos.totalHoy();
  return {
    carteraTotal: suma(activos),
    clientesConSaldo: activos.filter((c) => c.saldo > 0).length,
    recaudadoHoy: hoy.total,
    abonosHoy: hoy.cantidad,
    porVencer: { cantidad: porVencer.length, monto: suma(porVencer) },
    morosos: { cantidad: morosos.length, monto: suma(morosos) },
  };
}

module.exports = { resumen };
