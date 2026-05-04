const express = require('express');
const router = express.Router();
const permisoController = require('../controller/permisoController');
const { verifyToken, checkRole } = require('../middleware/auth');

// ===== PERMISOS GLOBALES (afectan a todos los del rol) =====
router.get('/globales', verifyToken, checkRole(['admin']), permisoController.getPermisosGlobales);
router.put('/globales', verifyToken, checkRole(['admin']), permisoController.updatePermisoGlobal);

// ===== PERMISOS INDIVIDUALES (por usuario) =====
router.get('/usuario/:usuario_id', verifyToken, checkRole(['admin']), permisoController.getPermisosUsuario);
router.post('/usuario', verifyToken, checkRole(['admin']), permisoController.asignarPermisoUsuario);
router.delete('/usuario', verifyToken, checkRole(['admin']), permisoController.eliminarPermisoUsuario);
router.post('/usuario/reset', verifyToken, checkRole(['admin']), permisoController.resetPermisosUsuario);

// ===== LISTAR VENDEDORES CON PERMISOS =====
router.get('/vendedores', verifyToken, checkRole(['admin']), permisoController.getVendedoresConPermisos);

module.exports = router;