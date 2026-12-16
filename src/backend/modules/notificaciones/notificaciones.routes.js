const router = require('express').Router();
const asyncHandler = require('../../utils/asyncHandler');
const { requerirRol } = require('../../middlewares/roles');
const auditoria = require('../auditoria/auditoria.service');
const service = require('./notificaciones.service');

router.get('/config', asyncHandler(async (_req, res) => res.json(await service.obtenerConfig())));

router.put('/config', requerirRol('admin'), asyncHandler(async (req, res) => {
  res.json(await service.guardarConfig(req.body, auditoria.actorDe(req)));
}));

router.get('/alertas', asyncHandler(async (req, res) => res.json(await service.alertas(req.usuario.rol))));

module.exports = router;
