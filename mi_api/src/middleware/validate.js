const { body, validationResult } = require('express-validator');

const handleValidationErrors = (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
    }
    next();
};

const productoValidation = [
    body('codigo').notEmpty().withMessage('El código es obligatorio'),
    body('nombre').notEmpty().withMessage('El nombre es obligatorio'),
    body('precio_venta').isFloat({ min: 0 }).withMessage('Precio de venta inválido'),
    body('stock').isInt({ min: 0 }).withMessage('Stock inválido'),
    handleValidationErrors
];

const ventaValidation = [
    body('productos').isArray({ min: 1 }).withMessage('Debe incluir al menos un producto'),
    body('productos.*.producto_id').isInt().withMessage('ID de producto inválido'),
    body('productos.*.cantidad').isInt({ min: 1 }).withMessage('Cantidad inválida'),
    handleValidationErrors
];

const loginValidation = [
    body('email').isEmail().withMessage('Email inválido'),
    body('password').notEmpty().withMessage('La contraseña es obligatoria'),
    handleValidationErrors
];

module.exports = {
    productoValidation,
    ventaValidation,
    loginValidation
};