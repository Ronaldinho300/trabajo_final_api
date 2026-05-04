const express = require('express');
const router = express.Router();
const categoriaController = require('../controller/categoriaController');
const { verifyToken, checkPermiso } = require('../middleware/auth');

router.get('/', verifyToken, checkPermiso('categorias', 'ver'), categoriaController.getAll);
router.post('/', verifyToken, checkPermiso('categorias', 'crear'), categoriaController.create);
router.put('/:id', verifyToken, checkPermiso('categorias', 'editar'), categoriaController.update);
router.delete('/:id', verifyToken, checkPermiso('categorias', 'eliminar'), categoriaController.delete);

module.exports = router;