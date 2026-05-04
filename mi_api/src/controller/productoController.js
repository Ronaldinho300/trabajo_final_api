const productoModel = require('../models/productoModel');

const productoController = {
    getAll: async (req, res) => {
        try {
            const { search } = req.query;
            const productos = await productoModel.getAll(search);
            res.json(productos);
        } catch (error) {
            res.status(500).json({ message: 'Error al obtener productos', error: error.message });
        }
    },

    getById: async (req, res) => {
        try {
            const producto = await productoModel.getById(req.params.id);
            if (!producto) {
                return res.status(404).json({ message: 'Producto no encontrado' });
            }
            res.json(producto);
        } catch (error) {
            res.status(500).json({ message: 'Error al obtener producto' });
        }
    },

    create: async (req, res) => {
        try {
            const id = await productoModel.create(req.body);
            res.status(201).json({ message: 'Producto creado', id });
        } catch (error) {
            if (error.code === 'ER_DUP_ENTRY') {
                return res.status(400).json({ message: 'El código de producto ya existe' });
            }
            res.status(500).json({ message: 'Error al crear producto', error: error.message });
        }
    },

    update: async (req, res) => {
        try {
            await productoModel.update(req.params.id, req.body);
            res.json({ message: 'Producto actualizado' });
        } catch (error) {
            res.status(500).json({ message: 'Error al actualizar producto' });
        }
    },

    delete: async (req, res) => {
        try {
            await productoModel.delete(req.params.id);
            res.json({ message: 'Producto eliminado' });
        } catch (error) {
            res.status(500).json({ message: 'Error al eliminar producto' });
        }
    },

    getLowStock: async (req, res) => {
        try {
            const productos = await productoModel.getLowStock();
            res.json(productos);
        } catch (error) {
            res.status(500).json({ message: 'Error al obtener productos con bajo stock' });
        }
    },

    getProximosVencer: async (req, res) => {
        try {
            const productos = await productoModel.getProximosVencer();
            res.json(productos);
        } catch (error) {
            res.status(500).json({ message: 'Error al obtener productos próximos a vencer' });
        }
    }
};

module.exports = productoController;