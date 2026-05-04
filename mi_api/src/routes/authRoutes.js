const express = require('express');
const router = express.Router();
const authController = require('../controller/authController');
const { verifyToken, checkRole } = require('../middleware/auth');
const { loginValidation } = require('../middleware/validate');

router.post('/login', loginValidation, authController.login);
router.post('/register', verifyToken, checkRole(['admin']), authController.register);
router.get('/me', verifyToken, authController.me);
router.get('/users', verifyToken, checkRole(['admin']), authController.getAllUsers);

// Nuevas rutas para recuperación de cuenta bloqueada
router.post('/recuperar', authController.solicitarRecuperacion);
router.post('/desbloquear', authController.desbloquearCuenta);
router.post('/estado', authController.verificarEstado);

module.exports = router;