const ROLES = { admin: 'Administrador', cajero: 'Cajero' };

const METODOS_PAGO = [
  'Efectivo (Caja)',
  'Transferencia Banco Pichincha',
  'Transferencia Banco Guayaquil',
  'DeUna / Depósito',
];

const VENTANA_POR_VENCER = 7;

module.exports = { ROLES, METODOS_PAGO, VENTANA_POR_VENCER };
