const express = require('express');
const router = express.Router();

function crearRutasAuth(usuarioController, tokenModel, authMiddleware) {
    
    router.post('/login', async (req, res) => {
        await usuarioController.loginUsuario(req, res);
    });


    router.post('/logout', authMiddleware.validarToken, async (req, res) => {
        await usuarioController.logoutUsuario(req, res);
    });


    router.get('/perfil', authMiddleware.validarToken, async (req, res) => {
        await usuarioController.obtenerPerfil(req, res);
    });


    router.post('/renovar', authMiddleware.validarToken, async (req, res) => {
        try {
            const nuevoToken = await tokenModel.renovarToken(req.token);
            
            res.json({
                mensaje: 'Token renovado exitosamente',
                token: nuevoToken.token,
                expiracion: nuevoToken.expiracion,
                expira_en_minutos: nuevoToken.expira_en_minutos
            });
        } catch (error) {
            console.error('Error al renovar token:', error);
            res.status(400).json({
                error: 'Error al renovar token',
                mensaje: error.message
            });
        }
    });


    router.get('/token/info', authMiddleware.validarToken, async (req, res) => {
        try {
            const infoToken = await tokenModel.obtenerInfoToken(req.token);
            
            res.json({
                mensaje: 'Información del token obtenida exitosamente',
                token_info: infoToken
            });
        } catch (error) {
            console.error('Error al obtener información del token:', error);
            res.status(400).json({
                error: 'Error al obtener información del token',
                mensaje: error.message
            });
        }
    });


    router.post('/token/invalidar-todos', authMiddleware.validarToken, async (req, res) => {
        try {
            await tokenModel.invalidarTokensUsuario(req.usuario.id);
            
            res.json({
                mensaje: 'Todos los tokens del usuario han sido invalidados'
            });
        } catch (error) {
            console.error('Error al invalidar tokens:', error);
            res.status(500).json({
                error: 'Error al invalidar tokens',
                mensaje: error.message
            });
        }
    });


    router.post('/configurar-expiracion', authMiddleware.validarToken, async (req, res) => {
        try {
            const { minutos } = req.body;
            
            if (!minutos || minutos < 1 || minutos > 1440) { // máximo 24 horas
                return res.status(400).json({
                    error: 'Tiempo inválido',
                    mensaje: 'El tiempo debe estar entre 1 y 1440 minutos (24 horas)'
                });
            }
            
            const resultado = tokenModel.configurarExpiracion(minutos);
            
            res.json({
                mensaje: resultado.mensaje,
                nueva_configuracion: tokenModel.obtenerConfiguracion()
            });
        } catch (error) {
            console.error('Error al configurar expiración:', error);
            res.status(500).json({
                error: 'Error al configurar expiración',
                mensaje: error.message
            });
        }
    });

    router.get('/configuracion', authMiddleware.validarTokenOpcional, async (req, res) => {
        try {
            const configuracion = tokenModel.obtenerConfiguracion();
            
            res.json({
                mensaje: 'Configuración de autenticación obtenida',
                configuracion: configuracion
            });
        } catch (error) {
            console.error('Error al obtener configuración:', error);
            res.status(500).json({
                error: 'Error al obtener configuración',
                mensaje: error.message
            });
        }
    });

    return router;
}

module.exports = crearRutasAuth;