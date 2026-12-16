const jwt = require('jsonwebtoken');
const config = require('../config/env');
const db = require('../config/db');
const HttpError = require('../utils/httpError');

async function autenticar(req, _res, next) {
  try {
    const [tipo, token] = (req.headers.authorization || '').split(' ');
    if (tipo !== 'Bearer' || !token) throw new HttpError(401, 'Sesión no válida. Inicie sesión.');

    let payload;
    try {
      payload = jwt.verify(token, config.jwt.secret);
    } catch (_e) {
      throw new HttpError(401, 'Sesión expirada. Vuelva a iniciar sesión.');
    }

    const { rows } = await db.query('SELECT id, username, nombre, rol, activo FROM usuarios WHERE id = $1', [payload.sub]);
    if (!rows.length || !rows[0].activo) throw new HttpError(401, 'Usuario no autorizado.');

    req.usuario = rows[0];
    return next();
  } catch (err) {
    return next(err);
  }
}

module.exports = { autenticar };
