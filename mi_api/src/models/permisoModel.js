const { pool } = require('../config/database');

const permisoModel = {
    getPermisosRol: async (rol) => {
        const { rows } = await pool.query(
            'SELECT modulo, accion, permitido FROM permisos_rol WHERE rol = $1',
            [rol]
        );
        return rows;
    },

    updatePermisoRol: async (rol, modulo, accion, permitido) => {
        await pool.query(
            `INSERT INTO permisos_rol (rol, modulo, accion, permitido) 
             VALUES ($1, $2, $3, $4)
             ON CONFLICT (rol, modulo, accion) DO UPDATE SET permitido = $4`,
            [rol, modulo, accion, permitido]
        );
        return true;
    },

    getPermisosUsuario: async (usuarioId) => {
        const { rows } = await pool.query(
            'SELECT modulo, accion, permitido FROM permisos_usuario WHERE usuario_id = $1',
            [usuarioId]
        );
        return rows;
    },

    asignarPermisoUsuario: async (usuarioId, modulo, accion, permitido, asignadoPor) => {
        await pool.query(
            `INSERT INTO permisos_usuario (usuario_id, modulo, accion, permitido, asignado_por) 
             VALUES ($1, $2, $3, $4, $5)
             ON CONFLICT (usuario_id, modulo, accion) DO UPDATE SET permitido = $4, asignado_por = $5`,
            [usuarioId, modulo, accion, permitido, asignadoPor]
        );
        return true;
    },

    eliminarPermisoUsuario: async (usuarioId, modulo, accion) => {
        await pool.query(
            'DELETE FROM permisos_usuario WHERE usuario_id = $1 AND modulo = $2 AND accion = $3',
            [usuarioId, modulo, accion]
        );
        return true;
    },

    eliminarTodosPermisosUsuario: async (usuarioId) => {
        await pool.query(
            'DELETE FROM permisos_usuario WHERE usuario_id = $1',
            [usuarioId]
        );
        return true;
    },

    verificarPermiso: async (usuarioId, rol, modulo, accion) => {
        if (rol === 'admin') return true;

        const { rows: individual } = await pool.query(
            'SELECT permitido FROM permisos_usuario WHERE usuario_id = $1 AND modulo = $2 AND accion = $3',
            [usuarioId, modulo, accion]
        );

        if (individual.length > 0) {
            return individual[0].permitido === true;
        }

        const { rows: global } = await pool.query(
            'SELECT permitido FROM permisos_rol WHERE rol = $1 AND modulo = $2 AND accion = $3',
            [rol, modulo, accion]
        );

        if (global.length > 0) {
            return global[0].permitido === true;
        }

        return false;
    },

    getPermisosCompletosUsuario: async (usuarioId, rol) => {
        if (rol === 'admin') {
            const modulos = ['inventario', 'ventas', 'alertas', 'categorias'];
            const acciones = {
                inventario: ['ver', 'crear', 'editar', 'eliminar'],
                ventas: ['ver', 'crear', 'anular'],
                alertas: ['ver', 'generar', 'marcar_leidas', 'eliminar'],
                categorias: ['ver', 'crear', 'editar', 'eliminar']
            };
            const resultado = [];
            for (const mod of modulos) {
                for (const acc of acciones[mod]) {
                    resultado.push({ modulo: mod, accion: acc, permitido: true, tipo: 'admin' });
                }
            }
            return resultado;
        }

        const { rows: globales } = await pool.query(
            'SELECT modulo, accion, permitido FROM permisos_rol WHERE rol = $1',
            [rol]
        );

        const { rows: individuales } = await pool.query(
            'SELECT modulo, accion, permitido FROM permisos_usuario WHERE usuario_id = $1',
            [usuarioId]
        );

        const permisosMap = new Map();
        
        for (const p of globales) {
            const key = `${p.modulo}:${p.accion}`;
            permisosMap.set(key, { ...p, tipo: 'global' });
        }

        for (const p of individuales) {
            const key = `${p.modulo}:${p.accion}`;
            permisosMap.set(key, { ...p, tipo: 'individual' });
        }

        return Array.from(permisosMap.values());
    },

    getVendedoresConPermisos: async () => {
        const { rows } = await pool.query(`
            SELECT u.id, u.nombre, u.email, u.activo,
                   pu.modulo, pu.accion, pu.permitido, pu.created_at
            FROM usuarios u
            LEFT JOIN permisos_usuario pu ON u.id = pu.usuario_id
            WHERE u.rol = 'vendedor'
            ORDER BY u.nombre, pu.modulo, pu.accion
        `);
        return rows;
    }
};

module.exports = permisoModel;