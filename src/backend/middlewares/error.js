const HttpError = require('../utils/httpError');

function noEncontrado(_req, _res, next) {
  next(new HttpError(404, 'Recurso no encontrado.'));
}

// eslint-disable-next-line no-unused-vars
function manejarErrores(err, _req, res, _next) {
  if (err instanceof HttpError) {
    return res.status(err.status).json({ error: err.message, code: err.code });
  }
  if (err && err.code === '23505') {
    return res.status(409).json({ error: 'El registro ya existe.', code: 'DUPLICADO' });
  }
  if (err && err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'El cuerpo de la solicitud no es un JSON válido.' });
  }
  console.error(err);
  return res.status(500).json({ error: 'Ha ocurrido un error inesperado. Intente nuevamente.' });
}

module.exports = { noEncontrado, manejarErrores };
