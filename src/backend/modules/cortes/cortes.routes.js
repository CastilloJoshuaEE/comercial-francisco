const router = require('express').Router();
const asyncHandler = require('../../utils/asyncHandler');
const { requerirRol } = require('../../middlewares/roles');
const auditoria = require('../auditoria/auditoria.service');
const service = require('./cortes.service');

router.get('/', asyncHandler(async (_req, res) => res.json(await service.listar())));

router.put('/:clienteId', requerirRol('admin'), asyncHandler(async (req, res) => {
  res.json(await service.definir(Number(req.params.clienteId), req.body.fechaCorte, auditoria.actorDe(req)));
}));

module.exports = router;
