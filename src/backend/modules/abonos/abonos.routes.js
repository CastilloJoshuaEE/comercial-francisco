const router = require('express').Router();
const asyncHandler = require('../../utils/asyncHandler');
const { requerirRol } = require('../../middlewares/roles');
const auditoria = require('../auditoria/auditoria.service');
const service = require('./abonos.service');

router.get('/', asyncHandler(async (req, res) => res.json(await service.listar(String(req.query.q || '').trim()))));

router.post('/', asyncHandler(async (req, res) => {
  res.status(201).json(await service.registrar(req.body, auditoria.actorDe(req)));
}));

router.get('/:id/comprobante', asyncHandler(async (req, res) => res.json(await service.comprobante(Number(req.params.id)))));

router.post('/:id/anular', requerirRol('admin'), asyncHandler(async (req, res) => {
  res.json(await service.anular(Number(req.params.id), auditoria.actorDe(req)));
}));

module.exports = router;
