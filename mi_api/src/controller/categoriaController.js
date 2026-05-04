const categoriaModel = require('../models/categoriaModel');

const categoriaController = {
    getAll: async (req, res) => {
        try {
            const categorias = await categoriaModel.getAll();
            res.json(categorias);
        } catch (error) {
            res.status(500).json({ message: 'Error al obtener categorías' });
        }
    },

    create: async (req, res) => {
        try {
            const { nombre, descripcion } = req.body;
            const id = await categoriaModel.create(nombre, descripcion);
            res.status(201).json({ message: 'Categoría creada', id });
        } catch (error) {
            res.status(500).json({ message: 'Error al crear categoría' });
        }
    },

    update: async (req, res) => {
        try {
            const { nombre, descripcion } = req.body;
            await categoriaModel.update(req.params.id, nombre, descripcion);
            res.json({ message: 'Categoría actualizada' });
        } catch (error) {
            res.status(500).json({ message: 'Error al actualizar categoría' });
        }
    },

    delete: async (req, res) => {
        try {
            await categoriaModel.delete(req.params.id);
            res.json({ message: 'Categoría eliminada' });
        } catch (error) {
            res.status(500).json({ message: 'Error al eliminar categoría' });
        }
    }
};

module.exports = categoriaController;