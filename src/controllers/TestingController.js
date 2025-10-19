class TestingController {
    constructor(usuarioModel, tokenModel, database) {
        this.usuarioModel = usuarioModel;
        this.tokenModel = tokenModel;
        this.database = database;
    }

    /**
     * Verificar estado de la API
     */
    async verificarEstado(req, res) {
        try {
            // Verificar conexión a base de datos
            const estadisticas = await this.usuarioModel.obtenerEstadisticas();
            
            // Verificar configuración de tokens
            const configToken = this.tokenModel.obtenerConfiguracion();

            res.json({
                mensaje: 'API funcionando correctamente',
                estado: 'ACTIVA',
                version: '1.0.0',
                fecha_verificacion: new Date().toISOString(),
                componentes: {
                    base_de_datos: {
                        estado: 'CONECTADA',
                        total_usuarios: estadisticas.total_usuarios
                    },
                    autenticacion: {
                        estado: 'ACTIVA',
                        expiracion_tokens: configToken.expiracion_minutos + ' minutos'
                    }
                },
                endpoints_disponibles: {
                    usuarios: '/api/usuarios',
                    auth: '/api/auth',
                    estadisticas: '/api/estadisticas',
                    testing: '/api/testing'
                }
            });

        } catch (error) {
            console.error('Error al verificar estado de la API:', error);
            res.status(500).json({
                mensaje: 'Error en la verificación del estado',
                estado: 'ERROR',
                error: error.message,
                fecha_verificacion: new Date().toISOString()
            });
        }
    }

    /**
     * Crear datos de prueba
     */
    async crearDatosPrueba(req, res) {
        try {
            const usuariosPrueba = [
                {
                    nombre: 'Usuario Test 1',
                    email: 'test1@ejemplo.com',
                    password: 'password123',
                    telefono: '123456789',
                    direccion: 'Calle Test 123',
                    genero: 'M'
                },
                {
                    nombre: 'Usuario Test 2',
                    email: 'test2@ejemplo.com',
                    password: 'password123',
                    telefono: '987654321',
                    direccion: 'Avenida Test 456',
                    genero: 'F'
                },
                {
                    nombre: 'Usuario Test 3',
                    email: 'test3@ejemplo.com',
                    password: 'password123',
                    telefono: '555666777',
                    direccion: 'Plaza Test 789',
                    genero: 'Otro'
                }
            ];

            const usuariosCreados = [];

            for (const userData of usuariosPrueba) {
                try {
                    // Verificar si el usuario ya existe
                    const existente = await this.usuarioModel.obtenerPorEmail(userData.email);
                    if (!existente) {
                        const usuario = await this.usuarioModel.crear(userData);
                        usuariosCreados.push(usuario);
                    }
                } catch (error) {
                    console.log(`Usuario ${userData.email} ya existe o error al crear:`, error.message);
                }
            }

            res.json({
                mensaje: 'Datos de prueba creados exitosamente',
                usuarios_creados: usuariosCreados.length,
                usuarios: usuariosCreados,
                nota: 'Los usuarios ya existentes no fueron duplicados'
            });

        } catch (error) {
            console.error('Error al crear datos de prueba:', error);
            res.status(500).json({
                error: 'Error interno del servidor',
                mensaje: 'No se pudieron crear los datos de prueba'
            });
        }
    }

    /**
     * Limpiar datos de prueba
     */
    async limpiarDatosPrueba(req, res) {
        try {
            const emailsPrueba = ['test1@ejemplo.com', 'test2@ejemplo.com', 'test3@ejemplo.com'];
            let usuariosEliminados = 0;

            for (const email of emailsPrueba) {
                try {
                    const usuario = await this.usuarioModel.obtenerPorEmail(email);
                    if (usuario) {
                        await this.usuarioModel.eliminar(usuario.id);
                        await this.tokenModel.invalidarTokensUsuario(usuario.id);
                        usuariosEliminados++;
                    }
                } catch (error) {
                    console.log(`Error al eliminar usuario ${email}:`, error.message);
                }
            }

            res.json({
                mensaje: 'Datos de prueba limpiados exitosamente',
                usuarios_eliminados: usuariosEliminados
            });

        } catch (error) {
            console.error('Error al limpiar datos de prueba:', error);
            res.status(500).json({
                error: 'Error interno del servidor',
                mensaje: 'No se pudieron limpiar los datos de prueba'
            });
        }
    }

    /**
     * Probar operaciones CRUD completas
     */
    async probarCRUD(req, res) {
        try {
            const resultados = {
                crear: null,
                leer: null,
                actualizar: null,
                eliminar: null
            };

            // 1. Crear usuario de prueba
            try {
                const usuarioTest = {
                    nombre: 'CRUD Test User',
                    email: 'crud.test@ejemplo.com',
                    password: 'testpassword123',
                    telefono: '111222333'
                };

                // Eliminar si existe
                const existente = await this.usuarioModel.obtenerPorEmail(usuarioTest.email);
                if (existente) {
                    await this.usuarioModel.eliminar(existente.id);
                }

                const usuarioCreado = await this.usuarioModel.crear(usuarioTest);
                resultados.crear = {
                    exito: true,
                    usuario_id: usuarioCreado.id,
                    mensaje: 'Usuario creado exitosamente'
                };

                // 2. Leer usuario
                const usuarioLeido = await this.usuarioModel.obtenerPorId(usuarioCreado.id);
                resultados.leer = {
                    exito: usuarioLeido !== null,
                    mensaje: usuarioLeido ? 'Usuario leído exitosamente' : 'Error al leer usuario'
                };

                // 3. Actualizar usuario
                const datosActualizacion = {
                    nombre: 'CRUD Test User ACTUALIZADO',
                    telefono: '999888777'
                };
                const usuarioActualizado = await this.usuarioModel.actualizar(usuarioCreado.id, datosActualizacion);
                resultados.actualizar = {
                    exito: true,
                    mensaje: 'Usuario actualizado exitosamente',
                    datos_nuevos: usuarioActualizado
                };

                // 4. Eliminar usuario
                await this.usuarioModel.eliminar(usuarioCreado.id);
                const usuarioEliminado = await this.usuarioModel.obtenerPorId(usuarioCreado.id);
                resultados.eliminar = {
                    exito: usuarioEliminado === null,
                    mensaje: usuarioEliminado === null ? 'Usuario eliminado exitosamente' : 'Error al eliminar usuario'
                };

            } catch (error) {
                console.error('Error en prueba CRUD:', error);
                return res.status(500).json({
                    error: 'Error en prueba CRUD',
                    mensaje: error.message,
                    resultados_parciales: resultados
                });
            }

            res.json({
                mensaje: 'Prueba CRUD completada exitosamente',
                resultados: resultados,
                resumen: {
                    crear: resultados.crear?.exito || false,
                    leer: resultados.leer?.exito || false,
                    actualizar: resultados.actualizar?.exito || false,
                    eliminar: resultados.eliminar?.exito || false
                },
                fecha_prueba: new Date().toISOString()
            });

        } catch (error) {
            console.error('Error en prueba CRUD:', error);
            res.status(500).json({
                error: 'Error interno del servidor',
                mensaje: 'No se pudo completar la prueba CRUD'
            });
        }
    }

    /**
     * Probar sistema de autenticación
     */
    async probarAutenticacion(req, res) {
        try {
            const resultados = {
                crear_usuario: null,
                login: null,
                validar_token: null,
                renovar_token: null,
                logout: null
            };

            // 1. Crear usuario de prueba para autenticación
            const usuarioAuth = {
                nombre: 'Auth Test User',
                email: 'auth.test@ejemplo.com',
                password: 'authtest123'
            };

            // Eliminar si existe
            const existente = await this.usuarioModel.obtenerPorEmail(usuarioAuth.email);
            if (existente) {
                await this.usuarioModel.eliminar(existente.id);
                await this.tokenModel.invalidarTokensUsuario(existente.id);
            }

            const usuarioCreado = await this.usuarioModel.crear(usuarioAuth);
            resultados.crear_usuario = {
                exito: true,
                mensaje: 'Usuario de prueba creado'
            };

            // 2. Probar login
            const passwordValido = await this.usuarioModel.verificarPassword(usuarioAuth.password, usuarioCreado.password);
            if (passwordValido) {
                const tokenData = await this.tokenModel.crearToken(usuarioCreado.id, {
                    email: usuarioCreado.email,
                    nombre: usuarioCreado.nombre
                });

                resultados.login = {
                    exito: true,
                    mensaje: 'Login exitoso',
                    token_generado: true
                };

                // 3. Validar token
                const validacion = await this.tokenModel.validarToken(tokenData.token);
                resultados.validar_token = {
                    exito: validacion.valido,
                    mensaje: validacion.valido ? 'Token válido' : 'Token inválido'
                };

                // 4. Renovar token
                const nuevoToken = await this.tokenModel.renovarToken(tokenData.token);
                resultados.renovar_token = {
                    exito: nuevoToken.token !== undefined,
                    mensaje: 'Token renovado exitosamente'
                };

                // 5. Logout (invalidar token)
                await this.tokenModel.invalidarToken(nuevoToken.token);
                try {
                    await this.tokenModel.validarToken(nuevoToken.token);
                    resultados.logout = {
                        exito: false,
                        mensaje: 'Error: Token sigue válido después del logout'
                    };
                } catch (error) {
                    resultados.logout = {
                        exito: true,
                        mensaje: 'Logout exitoso - Token invalidado'
                    };
                }
            }

            // Limpiar usuario de prueba
            await this.usuarioModel.eliminar(usuarioCreado.id);

            res.json({
                mensaje: 'Prueba de autenticación completada',
                resultados: resultados,
                resumen: {
                    crear_usuario: resultados.crear_usuario?.exito || false,
                    login: resultados.login?.exito || false,
                    validar_token: resultados.validar_token?.exito || false,
                    renovar_token: resultados.renovar_token?.exito || false,
                    logout: resultados.logout?.exito || false
                },
                fecha_prueba: new Date().toISOString()
            });

        } catch (error) {
            console.error('Error en prueba de autenticación:', error);
            res.status(500).json({
                error: 'Error interno del servidor',
                mensaje: 'No se pudo completar la prueba de autenticación'
            });
        }
    }

    /**
     * Obtener información de configuración
     */
    async obtenerConfiguracion(req, res) {
        try {
            const configToken = this.tokenModel.obtenerConfiguracion();

            res.json({
                mensaje: 'Configuración de la API',
                configuracion: {
                    tokens: {
                        expiracion_minutos: configToken.expiracion_minutos,
                        algoritmo: configToken.algoritmo_jwt
                    },
                    base_de_datos: {
                        tipo: 'SQLite',
                        ubicacion: 'database/usuarios.db'
                    },
                    api: {
                        version: '1.0.0',
                        cors_habilitado: true,
                        rate_limiting: true
                    }
                },
                fecha_consulta: new Date().toISOString()
            });

        } catch (error) {
            console.error('Error al obtener configuración:', error);
            res.status(500).json({
                error: 'Error interno del servidor',
                mensaje: 'No se pudo obtener la configuración'
            });
        }
    }

    /**
     * Limpiar tokens expirados
     */
    async limpiarTokensExpirados(req, res) {
        try {
            const resultado = await this.tokenModel.limpiarTokensExpirados();

            res.json({
                mensaje: 'Limpieza de tokens completada',
                tokens_eliminados: resultado.cantidad_eliminados,
                fecha_limpieza: new Date().toISOString()
            });

        } catch (error) {
            console.error('Error al limpiar tokens:', error);
            res.status(500).json({
                error: 'Error interno del servidor',
                mensaje: 'No se pudieron limpiar los tokens expirados'
            });
        }
    }
}

module.exports = TestingController;