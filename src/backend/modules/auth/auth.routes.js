const router = require('express').Router();
const asyncHandler = require('../../utils/asyncHandler');
const { autenticar } = require('../../middlewares/auth');
const auditoria = require('../auditoria/auditoria.service');
const service = require('./auth.service');

router.post('/login', asyncHandler(async (req, res) => {
  res.json(await service.login(req.body.username, req.body.password, req.ip));
}));

router.get('/me', autenticar, (req, res) => res.json(service.publico(req.usuario)));

router.post('/cambiar-clave', autenticar, asyncHandler(async (req, res) => {
  await service.cambiarClave(req.usuario, req.body.actual, req.body.nueva, auditoria.actorDe(req));
  res.json({ ok: true });
}));

module.exports = router;
