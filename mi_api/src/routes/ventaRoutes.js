const express = require('express');
const router = express.Router();
const ventaController = require('../controller/ventaController');
const { verifyToken, checkPermiso } = require('../middleware/auth');
const { ventaValidation } = require('../middleware/validate');

router.get('/', verifyToken, checkPermiso('ventas', 'ver'), ventaController.getAll);
router.get('/resumen-diario', verifyToken, checkPermiso('ventas', 'ver'), ventaController.getResumenDiario);
router.get('/:id', verifyToken, checkPermiso('ventas', 'ver'), ventaController.getById);
router.post('/', verifyToken, checkPermiso('ventas', 'crear'), ventaValidation, ventaController.create);
router.put('/anular/:id', verifyToken, checkPermiso('ventas', 'anular'), ventaController.anular);

module.exports = router;