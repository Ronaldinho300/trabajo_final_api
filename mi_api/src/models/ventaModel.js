const { pool } = require('../config/database');

const ventaModel = {
    getAll: async () => {
        const [rows] = await pool.query(`
            SELECT v.*, u.nombre as vendedor_nombre 
            FROM ventas v 
            JOIN usuarios u ON v.usuario_id = u.id 
            ORDER BY v.fecha DESC
        `);
        return rows;
    },

    getById: async (id) => {
        const [venta] = await pool.query(`
            SELECT v.*, u.nombre as vendedor_nombre 
            FROM ventas v 
            JOIN usuarios u ON v.usuario_id = u.id 
            WHERE v.id = ?
        `, [id]);
        
        if (venta.length === 0) return null;
        
        const [detalles] = await pool.query(`
            SELECT dv.*, p.nombre as producto_nombre, p.codigo 
            FROM detalle_ventas dv 
            JOIN productos p ON dv.producto_id = p.id 
            WHERE dv.venta_id = ?
        `, [id]);
        
        return { ...venta[0], detalles };
    },

    create: async (ventaData, detalles) => {
        const connection = await pool.getConnection();
        
        try {
            await connection.beginTransaction();

            // Insertar venta
            const [ventaResult] = await connection.query(
                `INSERT INTO ventas 
                 (codigo, usuario_id, cliente_nombre, cliente_documento, total, descuento, metodo_pago) 
                 VALUES (?, ?, ?, ?, ?, ?, ?)`,
                [ventaData.codigo, ventaData.usuario_id, ventaData.cliente_nombre, 
                 ventaData.cliente_documento, ventaData.total, ventaData.descuento, 
                 ventaData.metodo_pago]
            );

            const ventaId = ventaResult.insertId;

            // Insertar detalles y actualizar stock
            for (const item of detalles) {
                await connection.query(
                    `INSERT INTO detalle_ventas 
                     (venta_id, producto_id, cantidad, precio_unitario, subtotal) 
                     VALUES (?, ?, ?, ?, ?)`,
                    [ventaId, item.producto_id, item.cantidad, item.precio_unitario, item.subtotal]
                );

                // Registrar movimiento de stock
                const [producto] = await connection.query(
                    'SELECT stock FROM productos WHERE id = ?', [item.producto_id]
                );
                const stockAnterior = producto[0].stock;
                const stockNuevo = stockAnterior - item.cantidad;

                await connection.query(
                    `INSERT INTO movimientos_stock 
                     (producto_id, tipo, cantidad, stock_anterior, stock_nuevo, motivo, usuario_id, referencia) 
                     VALUES (?, 'salida', ?, ?, ?, 'Venta', ?, ?)`,
                    [item.producto_id, item.cantidad, stockAnterior, stockNuevo, 
                     ventaData.usuario_id, ventaData.codigo]
                );

                // Actualizar stock del producto
                await connection.query(
                    'UPDATE productos SET stock = ? WHERE id = ?',
                    [stockNuevo, item.producto_id]
                );
            }

            await connection.commit();
            return ventaId;
        } catch (error) {
            await connection.rollback();
            throw error;
        } finally {
            connection.release();
        }
    },

    anular: async (id) => {
        const connection = await pool.getConnection();
        
        try {
            await connection.beginTransaction();

            const [venta] = await connection.query('SELECT * FROM ventas WHERE id = ?', [id]);
            if (venta.length === 0) throw new Error('Venta no encontrada');

            const [detalles] = await connection.query(
                'SELECT * FROM detalle_ventas WHERE venta_id = ?', [id]
            );

            // Restaurar stock
            for (const item of detalles) {
                const [producto] = await connection.query(
                    'SELECT stock FROM productos WHERE id = ?', [item.producto_id]
                );
                const stockAnterior = producto[0].stock;
                const stockNuevo = stockAnterior + item.cantidad;

                await connection.query(
                    `INSERT INTO movimientos_stock 
                     (producto_id, tipo, cantidad, stock_anterior, stock_nuevo, motivo, referencia) 
                     VALUES (?, 'entrada', ?, ?, ?, 'Anulación de venta', ?)`,
                    [item.producto_id, item.cantidad, stockAnterior, stockNuevo, venta[0].codigo]
                );

                await connection.query(
                    'UPDATE productos SET stock = ? WHERE id = ?',
                    [stockNuevo, item.producto_id]
                );
            }

            await connection.query("UPDATE ventas SET estado = 'anulada' WHERE id = ?", [id]);
            await connection.commit();
            return true;
        } catch (error) {
            await connection.rollback();
            throw error;
        } finally {
            connection.release();
        }
    },

    getResumenDiario: async () => {
        const [rows] = await pool.query(`
            SELECT 
                DATE(fecha) as fecha,
                COUNT(*) as total_ventas,
                SUM(total) as total_ingresos
            FROM ventas 
            WHERE estado = 'completada' 
            AND DATE(fecha) = CURDATE()
            GROUP BY DATE(fecha)
        `);
        return rows[0] || { fecha: new Date(), total_ventas: 0, total_ingresos: 0 };
    }
};

module.exports = ventaModel;