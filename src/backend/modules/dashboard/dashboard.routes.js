const router = require('express').Router();
const asyncHandler = require('../../utils/asyncHandler');
const service = require('./dashboard.service');

router.get('/', asyncHandler(async (_req, res) => res.json(await service.resumen())));

module.exports = router;
