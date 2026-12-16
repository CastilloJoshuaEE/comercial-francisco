const router = require('express').Router();
const asyncHandler = require('../../utils/asyncHandler');
const { requerirRol } = require('../../middlewares/roles');
const auditoria = require('../auditoria/auditoria.service');
const service = require('./clientes.service');

router.get('/', asyncHandler(async (req, res) => {
  res.json(await service.listar({ q: String(req.query.q || '').trim(), soloActivos: req.query.activos === '1' }));
}));

router.post('/', asyncHandler(async (req, res) => {
  res.status(201).json(await service.crear(req.body, auditoria.actorDe(req)));
}));

router.put('/:id', requerirRol('admin'), asyncHandler(async (req, res) => {
  res.json(await service.actualizar(Number(req.params.id), req.body, auditoria.actorDe(req)));
}));

router.patch('/:id/estado', requerirRol('admin'), asyncHandler(async (req, res) => {
  res.json(await service.cambiarEstado(Number(req.params.id), req.body, auditoria.actorDe(req)));
}));

router.get('/:id/historial', asyncHandler(async (req, res) => {
  res.json(await service.historial(Number(req.params.id), auditoria.actorDe(req)));
}));

module.exports = router;
