const alertaModel = require('../models/alertaModel');

const alertaController = {
    getAll: async (req, res) => {
        try {
            const { no_leidas } = req.query;
            const alertas = await alertaModel.getAll(no_leidas === 'true');
            res.json(alertas);
        } catch (error) {
            res.status(500).json({ message: 'Error al obtener alertas' });
        }
    },

    generarAlertas: async (req, res) => {
        try {
            await alertaModel.generarAlertasAutomaticas();
            res.json({ message: 'Alertas generadas correctamente' });
        } catch (error) {
            res.status(500).json({ message: 'Error al generar alertas' });
        }
    },

    marcarLeida: async (req, res) => {
        try {
            await alertaModel.marcarLeida(req.params.id);
            res.json({ message: 'Alerta marcada como leída' });
        } catch (error) {
            res.status(500).json({ message: 'Error al marcar alerta' });
        }
    },

    marcarTodasLeidas: async (req, res) => {
        try {
            await alertaModel.marcarTodasLeidas();
            res.json({ message: 'Todas las alertas marcadas como leídas' });
        } catch (error) {
            res.status(500).json({ message: 'Error al marcar alertas' });
        }
    },

    delete: async (req, res) => {
        try {
            await alertaModel.delete(req.params.id);
            res.json({ message: 'Alerta eliminada' });
        } catch (error) {
            res.status(500).json({ message: 'Error al eliminar alerta' });
        }
    }
};

module.exports = alertaController;