const express = require('express');
const router = express.Router();
const productoController = require('../controller/productoController');
const { verifyToken, checkPermiso } = require('../middleware/auth');
const { productoValidation } = require('../middleware/validate');

router.get('/', verifyToken, checkPermiso('inventario', 'ver'), productoController.getAll);
router.get('/bajo-stock', verifyToken, checkPermiso('inventario', 'ver'), productoController.getLowStock);
router.get('/proximos-vencer', verifyToken, checkPermiso('inventario', 'ver'), productoController.getProximosVencer);
router.get('/:id', verifyToken, checkPermiso('inventario', 'ver'), productoController.getById);

router.post('/', verifyToken, checkPermiso('inventario', 'crear'), productoValidation, productoController.create);
router.put('/:id', verifyToken, checkPermiso('inventario', 'editar'), productoController.update);
router.delete('/:id', verifyToken, checkPermiso('inventario', 'eliminar'), productoController.delete);

module.exports = router;