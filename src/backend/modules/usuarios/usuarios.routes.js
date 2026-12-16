const router = require('express').Router();
const asyncHandler = require('../../utils/asyncHandler');
const { requerirRol } = require('../../middlewares/roles');
const auditoria = require('../auditoria/auditoria.service');
const service = require('./usuarios.service');

router.use(requerirRol('admin'));

router.get('/', asyncHandler(async (_req, res) => res.json(await service.listar())));

router.post('/', asyncHandler(async (req, res) => {
  res.status(201).json(await service.crear(req.body, auditoria.actorDe(req)));
}));

router.post('/:id/restablecer-clave', asyncHandler(async (req, res) => {
  res.json(await service.restablecerClave(Number(req.params.id), auditoria.actorDe(req)));
}));

router.patch('/:id/estado', asyncHandler(async (req, res) => {
  res.json(await service.cambiarEstado(Number(req.params.id), req.body.activo, auditoria.actorDe(req)));
}));

module.exports = router;
