const { pool } = require('../config/database');

const categoriaModel = {
    getAll: async () => {
        const [rows] = await pool.query('SELECT * FROM categorias ORDER BY nombre');
        return rows;
    },

    getById: async (id) => {
        const [rows] = await pool.query('SELECT * FROM categorias WHERE id = ?', [id]);
        return rows[0];
    },

    create: async (nombre, descripcion) => {
        const [result] = await pool.query(
            'INSERT INTO categorias (nombre, descripcion) VALUES (?, ?)',
            [nombre, descripcion]
        );
        return result.insertId;
    },

    update: async (id, nombre, descripcion) => {
        await pool.query(
            'UPDATE categorias SET nombre = ?, descripcion = ? WHERE id = ?',
            [nombre, descripcion, id]
        );
        return true;
    },

    delete: async (id) => {
        await pool.query('DELETE FROM categorias WHERE id = ?', [id]);
        return true;
    }
};

module.exports = categoriaModel;