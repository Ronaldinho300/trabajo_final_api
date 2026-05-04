const ventaModel = require('../models/ventaModel');
const productoModel = require('../models/productoModel');

const generarCodigo = () => {
    const fecha = new Date();
    const timestamp = fecha.getTime().toString(36).toUpperCase();
    return `VTA-${timestamp}`;
};

const ventaController = {
    getAll: async (req, res) => {
        try {
            const ventas = await ventaModel.getAll();
            res.json(ventas);
        } catch (error) {
            res.status(500).json({ message: 'Error al obtener ventas' });
        }
    },

    getById: async (req, res) => {
        try {
            const venta = await ventaModel.getById(req.params.id);
            if (!venta) {
                return res.status(404).json({ message: 'Venta no encontrada' });
            }
            res.json(venta);
        } catch (error) {
            res.status(500).json({ message: 'Error al obtener venta' });
        }
    },

    create: async (req, res) => {
        try {
            const { productos, cliente_nombre, cliente_documento, descuento, metodo_pago } = req.body;
            const usuario_id = req.user.id;

            // Validar stock
            for (const item of productos) {
                const producto = await productoModel.getById(item.producto_id);
                if (!producto) {
                    return res.status(400).json({ message: `Producto ID ${item.producto_id} no encontrado` });
                }
                if (producto.stock < item.cantidad) {
                    return res.status(400).json({ 
                        message: `Stock insuficiente para "${producto.nombre}". Disponible: ${producto.stock}` 
                    });
                }
            }

            // Calcular totales
            let total = 0;
            const detalles = [];
            for (const item of productos) {
                const producto = await productoModel.getById(item.producto_id);
                const subtotal = producto.precio_venta * item.cantidad;
                total += subtotal;
                detalles.push({
                    producto_id: item.producto_id,
                    cantidad: item.cantidad,
                    precio_unitario: producto.precio_venta,
                    subtotal
                });
            }

            const totalFinal = total - (descuento || 0);

            const ventaData = {
                codigo: generarCodigo(),
                usuario_id,
                cliente_nombre,
                cliente_documento,
                total: totalFinal,
                descuento: descuento || 0,
                metodo_pago: metodo_pago || 'efectivo'
            };

            const ventaId = await ventaModel.create(ventaData, detalles);

            res.status(201).json({
                message: 'Venta registrada exitosamente',
                ventaId,
                codigo: ventaData.codigo,
                total: totalFinal
            });
        } catch (error) {
            console.error('Error al crear venta:', error);
            res.status(500).json({ message: 'Error al registrar venta', error: error.message });
        }
    },

    anular: async (req, res) => {
        try {
            await ventaModel.anular(req.params.id);
            res.json({ message: 'Venta anulada correctamente' });
        } catch (error) {
            res.status(500).json({ message: 'Error al anular venta', error: error.message });
        }
    },

    getResumenDiario: async (req, res) => {
        try {
            const resumen = await ventaModel.getResumenDiario();
            res.json(resumen);
        } catch (error) {
            res.status(500).json({ message: 'Error al obtener resumen' });
        }
    }
};

module.exports = ventaController;