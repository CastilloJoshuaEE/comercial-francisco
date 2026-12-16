const TZ = 'America/Guayaquil';

export const money = (n) => `$${Number(n || 0).toFixed(2)}`;

export const fd = (s) => (s ? s.slice(0, 10).split('-').reverse().join('/') : '-');

export const fdt = (iso) =>
  iso
    ? new Date(iso).toLocaleString('es-EC', { timeZone: TZ, day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit', hour12: false })
    : '-';

export const hoyISO = () => new Intl.DateTimeFormat('en-CA', { timeZone: TZ }).format(new Date());

export const sumarDias = (iso, n) => {
  const d = new Date(`${iso}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
};

export const ESTADOS = {
  vencido: ['Vencido', 'bg-rose-100 text-rose-700'],
  'por-vencer': ['Por vencer', 'bg-amber-100 text-amber-700'],
  'al-dia': ['Al día', 'bg-emerald-100 text-emerald-700'],
};

export const METODOS_PAGO = [
  'Efectivo (Caja)',
  'Transferencia Banco Pichincha',
  'Transferencia Banco Guayaquil',
  'DeUna / Depósito',
];
