const jwt = require('jsonwebtoken');
const permisoModel = require('../models/permisoModel');

const verifyToken = (req, res, next) => {
    const token = req.headers['authorization']?.split(' ')[1];
    
    if (!token) {
        return res.status(403).json({ message: 'Token no proporcionado' });
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        req.user = decoded;
        next();
    } catch (error) {
        return res.status(401).json({ message: 'Token inválido o expirado' });
    }
};

// Middleware tradicional por rol (sigue funcionando)
const checkRole = (roles) => {
    return (req, res, next) => {
        if (!roles.includes(req.user.rol)) {
            return res.status(403).json({ message: 'No tienes permisos para esta acción' });
        }
        next();
    };
};

// ===== NUEVO: Middleware de permisos por módulo =====
// Uso: checkPermiso('inventario', 'crear')
// Verifica: 1) Si es admin -> pasa
//           2) Permiso individual del usuario
//           3) Permiso global del rol
const checkPermiso = (modulo, accion) => {
    return async (req, res, next) => {
        try {
            const { id, rol } = req.user;

            // Admin siempre tiene permiso
            if (rol === 'admin') {
                return next();
            }

            const tienePermiso = await permisoModel.verificarPermiso(id, rol, modulo, accion);

            if (!tienePermiso) {
                return res.status(403).json({
                    message: `No tienes permiso para ${accion} en el módulo de ${modulo}. Contacta al administrador.`,
                    modulo,
                    accion,
                    permitido: false
                });
            }

            next();
        } catch (error) {
            console.error('Error verificando permisos:', error);
            return res.status(500).json({ message: 'Error al verificar permisos' });
        }
    };
};

// Middleware opcional: solo verifica y añade info al req (no bloquea)
const addPermisosInfo = async (req, res, next) => {
    try {
        if (req.user) {
            const permisos = await permisoModel.getPermisosCompletosUsuario(req.user.id, req.user.rol);
            req.permisos = permisos;
        }
        next();
    } catch (error) {
        next();
    }
};

module.exports = { verifyToken, checkRole, checkPermiso, addPermisosInfo };