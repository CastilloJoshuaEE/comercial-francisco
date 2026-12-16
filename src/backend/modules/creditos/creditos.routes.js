const router = require('express').Router();
const asyncHandler = require('../../utils/asyncHandler');
const { requerirRol } = require('../../middlewares/roles');
const auditoria = require('../auditoria/auditoria.service');
const service = require('./creditos.service');

router.post('/', requerirRol('admin'), asyncHandler(async (req, res) => {
  res.status(201).json(await service.registrar(req.body, auditoria.actorDe(req)));
}));

module.exports = router;
