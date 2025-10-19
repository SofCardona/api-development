const express = require('express');
const router = express.Router();

function crearRutasEstadisticas(estadisticasController, authMiddleware) {
    

    router.get('/', authMiddleware.validarToken, async (req, res) => {
        await estadisticasController.obtenerEstadisticasGenerales(req, res);
    });


    router.get('/detalladas', authMiddleware.validarToken, async (req, res) => {
        await estadisticasController.obtenerEstadisticasDetalladas(req, res);
    });


    router.get('/diarias', authMiddleware.validarToken, async (req, res) => {
        await estadisticasController.obtenerEstadisticasDiarias(req, res);
    });


    router.get('/semanales', authMiddleware.validarToken, async (req, res) => {
        await estadisticasController.obtenerEstadisticasSemanales(req, res);
    });


    router.get('/mensuales', authMiddleware.validarToken, async (req, res) => {
        await estadisticasController.obtenerEstadisticasMensuales(req, res);
    });


    router.get('/reporte', authMiddleware.validarToken, async (req, res) => {
        await estadisticasController.obtenerReporteCompleto(req, res);
    });

    return router;
}

module.exports = crearRutasEstadisticas;