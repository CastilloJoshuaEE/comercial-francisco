const router = require('express').Router();
const asyncHandler = require('../../utils/asyncHandler');
const { requerirRol } = require('../../middlewares/roles');
const service = require('./auditoria.service');

router.get('/', requerirRol('admin'), asyncHandler(async (_req, res) => res.json(await service.listar())));

module.exports = router;
