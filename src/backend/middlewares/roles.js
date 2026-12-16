const HttpError = require('../utils/httpError');

const requerirRol = (...roles) => (req, _res, next) => {
  if (req.usuario && roles.includes(req.usuario.rol)) return next();
  return next(new HttpError(403, 'No tiene permisos para realizar esta acción.'));
};

module.exports = { requerirRol };
