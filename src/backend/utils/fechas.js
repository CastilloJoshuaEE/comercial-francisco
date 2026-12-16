const TZ_DEFECTO = process.env.APP_TZ || 'America/Guayaquil';

const MS_DIA = 86400000;

function hoyISO(tz = TZ_DEFECTO) {
  return new Intl.DateTimeFormat('en-CA', { timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
}

function anioEn(fecha, tz = TZ_DEFECTO) {
  return Number(new Intl.DateTimeFormat('en-CA', { timeZone: tz, year: 'numeric' }).format(new Date(fecha)));
}

// Diferencia en dias entre dos fechas ISO (isoA - isoB)
function diasEntre(isoA, isoB) {
  return Math.round((Date.parse(`${isoA}T00:00:00Z`) - Date.parse(`${isoB}T00:00:00Z`)) / MS_DIA);
}

function sumarDias(iso, n) {
  const d = new Date(`${iso}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

module.exports = { hoyISO, anioEn, diasEntre, sumarDias };
