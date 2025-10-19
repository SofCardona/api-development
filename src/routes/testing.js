const express = require('express');
const router = express.Router();

function crearRutasTesting(testingController, authMiddleware) {
    

    router.get('/estado', async (req, res) => {
        await testingController.verificarEstado(req, res);
    });


    router.post('/datos-prueba', async (req, res) => {
        await testingController.crearDatosPrueba(req, res);
    });


    router.delete('/datos-prueba', async (req, res) => {
        await testingController.limpiarDatosPrueba(req, res);
    });


    router.post('/crud', async (req, res) => {
        await testingController.probarCRUD(req, res);
    });


    router.post('/autenticacion', async (req, res) => {
        await testingController.probarAutenticacion(req, res);
    });


    router.get('/configuracion', async (req, res) => {
        await testingController.obtenerConfiguracion(req, res);
    });


    router.post('/limpiar-tokens', authMiddleware.validarTokenOpcional, async (req, res) => {
        await testingController.limpiarTokensExpirados(req, res);
    });

    router.get('/endpoints', async (req, res) => {
        res.json({
            mensaje: 'Lista completa de endpoints de la API',
            endpoints: {
                usuarios: {
                    descripcion: 'Gestión de usuarios (CRUD)',
                    rutas: [
                        'POST /api/usuarios - Crear usuario',
                        'GET /api/usuarios - Obtener todos los usuarios (AUTH)',
                        'GET /api/usuarios/:id - Obtener usuario por ID (AUTH)',
                        'PUT /api/usuarios/:id - Actualizar usuario (AUTH)',
                        'DELETE /api/usuarios/:id - Eliminar usuario (AUTH)'
                    ]
                },
                autenticacion: {
                    descripcion: 'Sistema de autenticación y tokens',
                    rutas: [
                        'POST /api/auth/login - Iniciar sesión',
                        'POST /api/auth/logout - Cerrar sesión (AUTH)',
                        'GET /api/auth/perfil - Obtener perfil (AUTH)',
                        'POST /api/auth/renovar - Renovar token (AUTH)',
                        'GET /api/auth/token/info - Info del token (AUTH)',
                        'POST /api/auth/token/invalidar-todos - Invalidar todos los tokens (AUTH)',
                        'POST /api/auth/configurar-expiracion - Configurar expiración (AUTH)',
                        'GET /api/auth/configuracion - Obtener configuración'
                    ]
                },
                estadisticas: {
                    descripcion: 'Estadísticas de usuarios',
                    rutas: [
                        'GET /api/estadisticas - Estadísticas generales (AUTH)',
                        'GET /api/estadisticas/detalladas - Estadísticas detalladas (AUTH)',
                        'GET /api/estadisticas/diarias - Estadísticas diarias (AUTH)',
                        'GET /api/estadisticas/semanales - Estadísticas semanales (AUTH)',
                        'GET /api/estadisticas/mensuales - Estadísticas mensuales (AUTH)',
                        'GET /api/estadisticas/reporte - Reporte completo (AUTH)'
                    ]
                },
                testing: {
                    descripcion: 'Endpoints para testing de la API',
                    rutas: [
                        'GET /api/testing/estado - Verificar estado de la API',
                        'POST /api/testing/datos-prueba - Crear datos de prueba',
                        'DELETE /api/testing/datos-prueba - Limpiar datos de prueba',
                        'POST /api/testing/crud - Probar operaciones CRUD',
                        'POST /api/testing/autenticacion - Probar autenticación',
                        'GET /api/testing/configuracion - Obtener configuración',
                        'POST /api/testing/limpiar-tokens - Limpiar tokens expirados',
                        'GET /api/testing/endpoints - Listar endpoints (este endpoint)'
                    ]
                }
            },
            notas: {
                autenticacion: 'Los endpoints marcados con (AUTH) requieren token de acceso en el header Authorization: Bearer TOKEN',
                formato_respuesta: 'Todas las respuestas están en formato JSON',
                códigos_estado: {
                    200: 'Éxito',
                    201: 'Creado exitosamente',
                    400: 'Datos inválidos',
                    401: 'No autorizado',
                    404: 'No encontrado',
                    500: 'Error interno del servidor'
                }
            },
            fecha_consulta: new Date().toISOString()
        });
    });

    return router;
}

module.exports = crearRutasTesting;