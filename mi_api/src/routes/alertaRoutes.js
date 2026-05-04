const express = require('express');
const router = express.Router();
const alertaController = require('../controller/alertaController');
const { verifyToken, checkPermiso } = require('../middleware/auth');

router.get('/', verifyToken, checkPermiso('alertas', 'ver'), alertaController.getAll);
router.post('/generar', verifyToken, checkPermiso('alertas', 'generar'), alertaController.generarAlertas);
router.put('/leer/:id', verifyToken, checkPermiso('alertas', 'marcar_leidas'), alertaController.marcarLeida);
router.put('/leer-todas', verifyToken, checkPermiso('alertas', 'marcar_leidas'), alertaController.marcarTodasLeidas);
router.delete('/:id', verifyToken, checkPermiso('alertas', 'eliminar'), alertaController.delete);

module.exports = router;