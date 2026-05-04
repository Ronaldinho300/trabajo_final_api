const { pool } = require('../config/database');

const productoModel = {
    getAll: async (search = '') => {
        let query = `
            SELECT p.*, c.nombre as categoria_nombre 
            FROM productos p 
            LEFT JOIN categorias c ON p.categoria_id = c.id 
            WHERE p.activo = 1
        `;
        const params = [];
        
        if (search) {
            query += ' AND (p.nombre LIKE ? OR p.codigo LIKE ?)';
            params.push(`%${search}%`, `%${search}%`);
        }
        
        query += ' ORDER BY p.nombre';
        const [rows] = await pool.query(query, params);
        return rows;
    },

    getById: async (id) => {
        const [rows] = await pool.query(
            `SELECT p.*, c.nombre as categoria_nombre 
             FROM productos p 
             LEFT JOIN categorias c ON p.categoria_id = c.id 
             WHERE p.id = ?`, 
            [id]
        );
        return rows[0];
    },

    create: async (producto) => {
        const { codigo, nombre, descripcion, categoria_id, precio_compra, precio_venta, 
                stock, stock_minimo, unidad_medida, fecha_vencimiento, proveedor } = producto;
        
        const [result] = await pool.query(
            `INSERT INTO productos 
             (codigo, nombre, descripcion, categoria_id, precio_compra, precio_venta, 
              stock, stock_minimo, unidad_medida, fecha_vencimiento, proveedor) 
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [codigo, nombre, descripcion, categoria_id, precio_compra, precio_venta, 
             stock, stock_minimo, unidad_medida, fecha_vencimiento, proveedor]
        );
        return result.insertId;
    },

    update: async (id, producto) => {
        const { nombre, descripcion, categoria_id, precio_compra, precio_venta, 
                stock, stock_minimo, unidad_medida, fecha_vencimiento, proveedor } = producto;
        
        await pool.query(
            `UPDATE productos SET 
             nombre = ?, descripcion = ?, categoria_id = ?, precio_compra = ?, 
             precio_venta = ?, stock = ?, stock_minimo = ?, unidad_medida = ?, 
             fecha_vencimiento = ?, proveedor = ? 
             WHERE id = ?`,
            [nombre, descripcion, categoria_id, precio_compra, precio_venta, 
             stock, stock_minimo, unidad_medida, fecha_vencimiento, proveedor, id]
        );
        return true;
    },

    delete: async (id) => {
        await pool.query('UPDATE productos SET activo = 0 WHERE id = ?', [id]);
        return true;
    },

    updateStock: async (id, nuevoStock) => {
        await pool.query('UPDATE productos SET stock = ? WHERE id = ?', [nuevoStock, id]);
        return true;
    },

    getLowStock: async () => {
        const [rows] = await pool.query(
            'SELECT * FROM productos WHERE stock <= stock_minimo AND activo = 1'
        );
        return rows;
    },

    getProximosVencer: async (dias = 30) => {
        const [rows] = await pool.query(
            `SELECT * FROM productos 
             WHERE fecha_vencimiento IS NOT NULL 
             AND fecha_vencimiento <= DATE_ADD(CURDATE(), INTERVAL ? DAY)
             AND fecha_vencimiento >= CURDATE()
             AND activo = 1`,
            [dias]
        );
        return rows;
    }
};

module.exports = productoModel;