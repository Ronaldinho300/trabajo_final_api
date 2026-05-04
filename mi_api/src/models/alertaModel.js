const { pool } = require('../config/database');

const alertaModel = {
    getAll: async (soloNoLeidas = false) => {
        let query = `
            SELECT a.*, p.nombre as producto_nombre, p.codigo, p.stock, p.stock_minimo, p.fecha_vencimiento
            FROM alertas a
            JOIN productos p ON a.producto_id = p.id
        `;
        if (soloNoLeidas) {
            query += ' WHERE a.leida = FALSE';
        }
        query += ' ORDER BY a.created_at DESC';
        
        const [rows] = await pool.query(query);
        return rows;
    },

    create: async (tipo, producto_id, mensaje) => {
        const [result] = await pool.query(
            'INSERT INTO alertas (tipo, producto_id, mensaje) VALUES (?, ?, ?)',
            [tipo, producto_id, mensaje]
        );
        return result.insertId;
    },

    marcarLeida: async (id) => {
        await pool.query('UPDATE alertas SET leida = TRUE WHERE id = ?', [id]);
        return true;
    },

    marcarTodasLeidas: async () => {
        await pool.query('UPDATE alertas SET leida = TRUE WHERE leida = FALSE');
        return true;
    },

    delete: async (id) => {
        await pool.query('DELETE FROM alertas WHERE id = ?', [id]);
        return true;
    },

    generarAlertasAutomaticas: async () => {
        // Alertas de bajo stock
        const [bajoStock] = await pool.query(`
            SELECT id, nombre, stock, stock_minimo 
            FROM productos 
            WHERE stock <= stock_minimo AND stock > 0 AND activo = 1
        `);

        for (const prod of bajoStock) {
            const [existe] = await pool.query(
                'SELECT id FROM alertas WHERE producto_id = ? AND tipo = ? AND leida = FALSE',
                [prod.id, 'bajo_stock']
            );
            if (existe.length === 0) {
                await pool.query(
                    'INSERT INTO alertas (tipo, producto_id, mensaje) VALUES (?, ?, ?)',
                    ['bajo_stock', prod.id, `El producto "${prod.nombre}" tiene stock bajo (${prod.stock} unidades, mínimo: ${prod.stock_minimo})`]
                );
            }
        }

        // Alertas de stock agotado
        const [agotado] = await pool.query(`
            SELECT id, nombre FROM productos WHERE stock = 0 AND activo = 1
        `);

        for (const prod of agotado) {
            const [existe] = await pool.query(
                'SELECT id FROM alertas WHERE producto_id = ? AND tipo = ? AND leida = FALSE',
                [prod.id, 'stock_agotado']
            );
            if (existe.length === 0) {
                await pool.query(
                    'INSERT INTO alertas (tipo, producto_id, mensaje) VALUES (?, ?, ?)',
                    ['stock_agotado', prod.id, `El producto "${prod.nombre}" está AGOTADO`]
                );
            }
        }

        // Alertas de próximo a vencer (30 días)
        const [proximos] = await pool.query(`
            SELECT id, nombre, fecha_vencimiento 
            FROM productos 
            WHERE fecha_vencimiento IS NOT NULL 
            AND fecha_vencimiento <= DATE_ADD(CURDATE(), INTERVAL 30 DAY)
            AND fecha_vencimiento >= CURDATE()
            AND activo = 1
        `);

        for (const prod of proximos) {
            const [existe] = await pool.query(
                'SELECT id FROM alertas WHERE producto_id = ? AND tipo = ? AND leida = FALSE',
                [prod.id, 'proximo_vencer']
            );
            if (existe.length === 0) {
                await pool.query(
                    'INSERT INTO alertas (tipo, producto_id, mensaje) VALUES (?, ?, ?)',
                    ['proximo_vencer', prod.id, `El producto "${prod.nombre}" vence el ${prod.fecha_vencimiento}`]
                );
            }
        }

        return true;
    }
};

module.exports = alertaModel;