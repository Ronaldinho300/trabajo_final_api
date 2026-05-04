const { pool } = require('../config/database');
const permisoModel = require('./permisoModel');

const userModel = {
    findByEmail: async (email) => {
        const { rows } = await pool.query('SELECT * FROM usuarios WHERE email = $1', [email]);
        return rows[0];
    },

    findById: async (id) => {
        const { rows } = await pool.query(
            'SELECT id, nombre, email, rol, activo, bloqueado, intentos_fallidos, created_at FROM usuarios WHERE id = $1', 
            [id]
        );
        return rows[0];
    },

    findByToken: async (token) => {
        const { rows } = await pool.query(
            'SELECT * FROM usuarios WHERE token_recuperacion = $1 AND token_expiracion > NOW()',
            [token]
        );
        return rows[0];
    },

    create: async (userData) => {
        const { nombre, email, password, rol } = userData;
        const { rows } = await pool.query(
            'INSERT INTO usuarios (nombre, email, password, rol, intentos_fallidos, bloqueado) VALUES ($1, $2, $3, $4, 0, FALSE) RETURNING id',
            [nombre, email, password, rol || 'vendedor']
        );
        return rows[0].id;
    },

    getAll: async () => {
        const { rows } = await pool.query(
            'SELECT id, nombre, email, rol, activo, bloqueado, intentos_fallidos, created_at FROM usuarios'
        );
        return rows;
    },

    incrementarIntentos: async (email) => {
        await pool.query(
            'UPDATE usuarios SET intentos_fallidos = intentos_fallidos + 1 WHERE email = $1',
            [email]
        );
    },

    bloquearCuenta: async (email) => {
        await pool.query(
            'UPDATE usuarios SET bloqueado = TRUE WHERE email = $1',
            [email]
        );
    },

    guardarTokenRecuperacion: async (email, token, expiracion) => {
        await pool.query(
            'UPDATE usuarios SET token_recuperacion = $1, token_expiracion = $2 WHERE email = $3',
            [token, expiracion, email]
        );
    },

    desbloquearCuenta: async (email) => {
        await pool.query(
            'UPDATE usuarios SET bloqueado = FALSE, intentos_fallidos = 0, token_recuperacion = NULL, token_expiracion = NULL WHERE email = $1',
            [email]
        );
    },

    desbloquearPorToken: async (token) => {
        const { rowCount } = await pool.query(
            `UPDATE usuarios 
             SET bloqueado = FALSE, intentos_fallidos = 0, token_recuperacion = NULL, token_expiracion = NULL 
             WHERE token_recuperacion = $1 AND token_expiracion > NOW()`,
            [token]
        );
        return rowCount > 0;
    },

    limpiarTokenExpirado: async (email) => {
        await pool.query(
            'UPDATE usuarios SET token_recuperacion = NULL, token_expiracion = NULL WHERE email = $1 AND token_expiracion <= NOW()',
            [email]
        );
    },

    getUserWithPermisos: async (id) => {
        const { rows } = await pool.query(
            'SELECT id, nombre, email, rol, activo, bloqueado, intentos_fallidos, created_at FROM usuarios WHERE id = $1',
            [id]
        );
        if (rows.length === 0) return null;
        
        const user = rows[0];
        const permisos = await permisoModel.getPermisosCompletosUsuario(user.id, user.rol);
        
        return { ...user, permisos };
    }
};

module.exports = userModel;