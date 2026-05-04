const permisoModel = require('../models/permisoModel');
const userModel = require('../models/userModel');

const permisoController = {
    // ===== PERMISOS GLOBALES POR ROL =====

    getPermisosGlobales: async (req, res) => {
        try {
            const { rol } = req.query;
            if (!rol) {
                return res.status(400).json({ message: 'Debes especificar el rol (admin o vendedor)' });
            }
            const permisos = await permisoModel.getPermisosRol(rol);
            res.json({ rol, permisos });
        } catch (error) {
            res.status(500).json({ message: 'Error al obtener permisos globales' });
        }
    },

    updatePermisoGlobal: async (req, res) => {
        try {
            const { rol, modulo, accion, permitido } = req.body;
            
            if (!rol || !modulo || !accion || permitido === undefined) {
                return res.status(400).json({ message: 'Faltan campos: rol, modulo, accion, permitido' });
            }

            await permisoModel.updatePermisoRol(rol, modulo, accion, permitido);
            
            res.json({
                message: `Permiso global actualizado: ${rol} ahora ${permitido ? 'PUEDE' : 'NO PUEDE'} ${accion} en ${modulo}`,
                rol,
                modulo,
                accion,
                permitido
            });
        } catch (error) {
            res.status(500).json({ message: 'Error al actualizar permiso global' });
        }
    },

    // ===== PERMISOS INDIVIDUALES POR USUARIO =====

    getPermisosUsuario: async (req, res) => {
        try {
            const { usuario_id } = req.params;
            const user = await userModel.findById(usuario_id);
            
            if (!user) {
                return res.status(404).json({ message: 'Usuario no encontrado' });
            }

            const permisos = await permisoModel.getPermisosCompletosUsuario(usuario_id, user.rol);
            res.json({
                usuario: {
                    id: user.id,
                    nombre: user.nombre,
                    email: user.email,
                    rol: user.rol
                },
                permisos
            });
        } catch (error) {
            res.status(500).json({ message: 'Error al obtener permisos del usuario' });
        }
    },

    asignarPermisoUsuario: async (req, res) => {
        try {
            const { usuario_id, modulo, accion, permitido } = req.body;
            const asignadoPor = req.user.id;

            if (!usuario_id || !modulo || !accion || permitido === undefined) {
                return res.status(400).json({ message: 'Faltan campos: usuario_id, modulo, accion, permitido' });
            }

            const user = await userModel.findById(usuario_id);
            if (!user) {
                return res.status(404).json({ message: 'Usuario no encontrado' });
            }

            if (user.rol === 'admin') {
                return res.status(400).json({ message: 'No se pueden modificar permisos de un administrador' });
            }

            await permisoModel.asignarPermisoUsuario(usuario_id, modulo, accion, permitido, asignadoPor);

            res.json({
                message: `Permiso individual asignado: ${user.nombre} ahora ${permitido ? 'PUEDE' : 'NO PUEDE'} ${accion} en ${modulo}`,
                usuario_id,
                modulo,
                accion,
                permitido
            });
        } catch (error) {
            res.status(500).json({ message: 'Error al asignar permiso' });
        }
    },

    eliminarPermisoUsuario: async (req, res) => {
        try {
            const { usuario_id, modulo, accion } = req.body;

            if (!usuario_id || !modulo || !accion) {
                return res.status(400).json({ message: 'Faltan campos: usuario_id, modulo, accion' });
            }

            await permisoModel.eliminarPermisoUsuario(usuario_id, modulo, accion);
            
            res.json({
                message: `Permiso individual eliminado. El usuario volverá a usar el permiso global del rol para ${accion} en ${modulo}`,
                usuario_id,
                modulo,
                accion
            });
        } catch (error) {
            res.status(500).json({ message: 'Error al eliminar permiso' });
        }
    },

    resetPermisosUsuario: async (req, res) => {
        try {
            const { usuario_id } = req.body;
            
            if (!usuario_id) {
                return res.status(400).json({ message: 'Falta usuario_id' });
            }

            await permisoModel.eliminarTodosPermisosUsuario(usuario_id);
            
            res.json({
                message: 'Todos los permisos individuales eliminados. El usuario ahora usa solo los permisos globales del rol.',
                usuario_id
            });
        } catch (error) {
            res.status(500).json({ message: 'Error al resetear permisos' });
        }
    },

    // ===== LISTAR VENDEDORES CON PERMISOS =====

    getVendedoresConPermisos: async (req, res) => {
        try {
            const vendedores = await permisoModel.getVendedoresConPermisos();
            
            // Agrupar por usuario
            const agrupado = {};
            for (const row of vendedores) {
                if (!agrupado[row.id]) {
                    agrupado[row.id] = {
                        id: row.id,
                        nombre: row.nombre,
                        email: row.email,
                        activo: row.activo,
                        permisos_individuales: []
                    };
                }
                if (row.modulo) {
                    agrupado[row.id].permisos_individuales.push({
                        modulo: row.modulo,
                        accion: row.accion,
                        permitido: row.permitido === 1,
                        asignado: row.created_at
                    });
                }
            }

            res.json(Object.values(agrupado));
        } catch (error) {
            res.status(500).json({ message: 'Error al obtener vendedores' });
        }
    }
};

module.exports = permisoController;