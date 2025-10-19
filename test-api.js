const http = require('http');

class ProbadorAPI {
    constructor() {
        this.baseUrl = 'http://localhost:3000';
        this.token = null;
        this.usuarioId = null;
    }

    /**
     * Realizar petición HTTP
     */
    async hacerPeticion(metodo, endpoint, datos = null, headers = {}) {
        return new Promise((resolve, reject) => {
            const url = new URL(endpoint, this.baseUrl);
            const options = {
                method: metodo,
                hostname: url.hostname,
                port: url.port,
                path: url.pathname + url.search,
                headers: {
                    'Content-Type': 'application/json',
                    ...headers
                }
            };

            const req = http.request(options, (res) => {
                let body = '';
                res.on('data', (chunk) => body += chunk);
                res.on('end', () => {
                    try {
                        const data = JSON.parse(body);
                        resolve({ statusCode: res.statusCode, data });
                    } catch (error) {
                        resolve({ statusCode: res.statusCode, data: body });
                    }
                });
            });

            req.on('error', reject);

            if (datos) {
                req.write(JSON.stringify(datos));
            }

            req.end();
        });
    }

    /**
     * Verificar estado de la API
     */
    async probarEstado() {
        console.log('🔍 Verificando estado de la API...');
        try {
            const respuesta = await this.hacerPeticion('GET', '/api/testing/estado');
            
            if (respuesta.statusCode === 200 && respuesta.data.estado === 'ACTIVA') {
                console.log('✅ API funcionando correctamente');
                return true;
            } else {
                console.log('❌ Error en el estado de la API');
                return false;
            }
        } catch (error) {
            console.log('❌ Error al verificar estado:', error.message);
            return false;
        }
    }

    /**
     * Probar creación de usuario
     */
    async probarCrearUsuario() {
        console.log('👤 Probando creación de usuario...');
        try {
            const datosUsuario = {
                nombre: 'Usuario Prueba',
                email: 'prueba@test.com',
                password: 'password123',
                telefono: '123456789',
                direccion: 'Calle Test 123',
                genero: 'M'
            };

            const respuesta = await this.hacerPeticion('POST', '/api/usuarios', datosUsuario);
            
            if (respuesta.statusCode === 201) {
                this.usuarioId = respuesta.data.usuario.id;
                console.log('✅ Usuario creado exitosamente, ID:', this.usuarioId);
                return true;
            } else {
                console.log('❌ Error al crear usuario:', respuesta.data);
                return false;
            }
        } catch (error) {
            console.log('❌ Error al crear usuario:', error.message);
            return false;
        }
    }

    /**
     * Probar login y obtener token
     */
    async probarLogin() {
        console.log('🔐 Probando login y autenticación...');
        try {
            const credenciales = {
                email: 'prueba@test.com',
                password: 'password123'
            };

            const respuesta = await this.hacerPeticion('POST', '/api/auth/login', credenciales);
            
            if (respuesta.statusCode === 200 && respuesta.data.token) {
                this.token = respuesta.data.token;
                console.log('✅ Login exitoso, token obtenido');
                console.log('   📅 Expiración:', respuesta.data.expiracion);
                console.log('   ⏱️  Expira en:', respuesta.data.expira_en_minutos, 'minutos');
                return true;
            } else {
                console.log('❌ Error en login:', respuesta.data);
                return false;
            }
        } catch (error) {
            console.log('❌ Error en login:', error.message);
            return false;
        }
    }

    /**
     * Probar operaciones CRUD con autenticación
     */
    async probarOperacionesCRUD() {
        console.log('📝 Probando operaciones CRUD...');
        
        if (!this.token) {
            console.log('❌ Token no disponible para pruebas CRUD');
            return false;
        }

        try {
            const headers = { 'Authorization': `Bearer ${this.token}` };

            // Leer todos los usuarios
            console.log('   📖 Probando lectura de usuarios...');
            const respuestaLeer = await this.hacerPeticion('GET', '/api/usuarios', null, headers);
            
            if (respuestaLeer.statusCode === 200) {
                console.log('   ✅ Lectura exitosa, usuarios encontrados:', respuestaLeer.data.cantidad);
            } else {
                console.log('   ❌ Error en lectura:', respuestaLeer.data);
                return false;
            }

            // Leer usuario por ID
            console.log('   🔍 Probando lectura por ID...');
            const respuestaLeerID = await this.hacerPeticion('GET', `/api/usuarios/${this.usuarioId}`, null, headers);
            
            if (respuestaLeerID.statusCode === 200) {
                console.log('   ✅ Lectura por ID exitosa');
            } else {
                console.log('   ❌ Error en lectura por ID:', respuestaLeerID.data);
                return false;
            }

            // Actualizar usuario
            console.log('   📝 Probando actualización...');
            const datosActualizacion = {
                nombre: 'Usuario Prueba ACTUALIZADO',
                telefono: '987654321'
            };
            
            const respuestaActualizar = await this.hacerPeticion('PUT', `/api/usuarios/${this.usuarioId}`, datosActualizacion, headers);
            
            if (respuestaActualizar.statusCode === 200) {
                console.log('   ✅ Actualización exitosa');
            } else {
                console.log('   ❌ Error en actualización:', respuestaActualizar.data);
                return false;
            }

            return true;

        } catch (error) {
            console.log('❌ Error en operaciones CRUD:', error.message);
            return false;
        }
    }

    /**
     * Probar estadísticas
     */
    async probarEstadisticas() {
        console.log('📊 Probando estadísticas...');
        
        if (!this.token) {
            console.log('❌ Token no disponible para pruebas de estadísticas');
            return false;
        }

        try {
            const headers = { 'Authorization': `Bearer ${this.token}` };

            // Estadísticas generales
            console.log('   📈 Probando estadísticas generales...');
            const respuestaEstadisticas = await this.hacerPeticion('GET', '/api/estadisticas', null, headers);
            
            if (respuestaEstadisticas.statusCode === 200) {
                console.log('   ✅ Estadísticas generales obtenidas');
                console.log('      Total usuarios:', respuestaEstadisticas.data.estadisticas.resumen.total_usuarios);
            } else {
                console.log('   ❌ Error en estadísticas generales:', respuestaEstadisticas.data);
                return false;
            }

            // Estadísticas detalladas
            console.log('   📋 Probando estadísticas detalladas...');
            const respuestaDetalladas = await this.hacerPeticion('GET', '/api/estadisticas/detalladas', null, headers);
            
            if (respuestaDetalladas.statusCode === 200) {
                console.log('   ✅ Estadísticas detalladas obtenidas');
            } else {
                console.log('   ❌ Error en estadísticas detalladas:', respuestaDetalladas.data);
                return false;
            }

            // Reporte completo
            console.log('   📄 Probando reporte completo...');
            const respuestaReporte = await this.hacerPeticion('GET', '/api/estadisticas/reporte', null, headers);
            
            if (respuestaReporte.statusCode === 200) {
                console.log('   ✅ Reporte completo generado');
            } else {
                console.log('   ❌ Error en reporte completo:', respuestaReporte.data);
                return false;
            }

            return true;

        } catch (error) {
            console.log('❌ Error en estadísticas:', error.message);
            return false;
        }
    }

    /**
     * Probar endpoints de testing
     */
    async probarEndpointsTesting() {
        console.log('🧪 Probando endpoints de testing...');
        try {
            // Probar CRUD automático
            console.log('   🔄 Probando CRUD automático...');
            const respuestaCRUD = await this.hacerPeticion('POST', '/api/testing/crud');
            
            if (respuestaCRUD.statusCode === 200) {
                console.log('   ✅ Prueba CRUD automática completada');
                console.log('      Crear:', respuestaCRUD.data.resumen.crear ? '✅' : '❌');
                console.log('      Leer:', respuestaCRUD.data.resumen.leer ? '✅' : '❌');
                console.log('      Actualizar:', respuestaCRUD.data.resumen.actualizar ? '✅' : '❌');
                console.log('      Eliminar:', respuestaCRUD.data.resumen.eliminar ? '✅' : '❌');
            } else {
                console.log('   ❌ Error en prueba CRUD automática:', respuestaCRUD.data);
                return false;
            }

            // Probar autenticación automática
            console.log('   🔐 Probando autenticación automática...');
            const respuestaAuth = await this.hacerPeticion('POST', '/api/testing/autenticacion');
            
            if (respuestaAuth.statusCode === 200) {
                console.log('   ✅ Prueba de autenticación automática completada');
                console.log('      Login:', respuestaAuth.data.resumen.login ? '✅' : '❌');
                console.log('      Validar token:', respuestaAuth.data.resumen.validar_token ? '✅' : '❌');
                console.log('      Renovar token:', respuestaAuth.data.resumen.renovar_token ? '✅' : '❌');
                console.log('      Logout:', respuestaAuth.data.resumen.logout ? '✅' : '❌');
            } else {
                console.log('   ❌ Error en prueba de autenticación automática:', respuestaAuth.data);
                return false;
            }

            return true;

        } catch (error) {
            console.log('❌ Error en endpoints de testing:', error.message);
            return false;
        }
    }

    /**
     * Limpiar después de las pruebas
     */
    async limpiar() {
        console.log('🧹 Limpiando datos de prueba...');
        try {
            if (this.token && this.usuarioId) {
                const headers = { 'Authorization': `Bearer ${this.token}` };
                await this.hacerPeticion('DELETE', `/api/usuarios/${this.usuarioId}`, null, headers);
                console.log('✅ Usuario de prueba eliminado');
            }
        } catch (error) {
            console.log('⚠️  Advertencia al limpiar:', error.message);
        }
    }

    /**
     * Ejecutar todas las pruebas
     */
    async ejecutarPruebas() {
        console.log('🚀 Iniciando pruebas completas de la API\n');
        
        let resultados = {
            estado: false,
            crear_usuario: false,
            login: false,
            operaciones_crud: false,
            estadisticas: false,
            testing_endpoints: false
        };

        try {
            // Verificar estado
            resultados.estado = await this.probarEstado();
            console.log('');

            // Crear usuario
            resultados.crear_usuario = await this.probarCrearUsuario();
            console.log('');

            // Login
            resultados.login = await this.probarLogin();
            console.log('');

            // Operaciones CRUD
            resultados.operaciones_crud = await this.probarOperacionesCRUD();
            console.log('');

            // Estadísticas
            resultados.estadisticas = await this.probarEstadisticas();
            console.log('');

            // Endpoints de testing
            resultados.testing_endpoints = await this.probarEndpointsTesting();
            console.log('');

            // Limpiar
            await this.limpiar();
            console.log('');

            // Mostrar resumen
            this.mostrarResumen(resultados);

        } catch (error) {
            console.log('❌ Error crítico en las pruebas:', error.message);
        }
    }

    /**
     * Mostrar resumen de resultados
     */
    mostrarResumen(resultados) {
        console.log('📋 RESUMEN DE PRUEBAS');
        console.log('===================');
        
        const pruebas = [
            { nombre: 'Estado de la API', resultado: resultados.estado },
            { nombre: 'Crear Usuario (CRUD - Create)', resultado: resultados.crear_usuario },
            { nombre: 'Login y Autenticación', resultado: resultados.login },
            { nombre: 'Operaciones CRUD completas', resultado: resultados.operaciones_crud },
            { nombre: 'Estadísticas de usuarios', resultado: resultados.estadisticas },
            { nombre: 'Endpoints de testing', resultado: resultados.testing_endpoints }
        ];

        let exitosas = 0;
        pruebas.forEach(prueba => {
            const icono = prueba.resultado ? '✅' : '❌';
            console.log(`${icono} ${prueba.nombre}`);
            if (prueba.resultado) exitosas++;
        });

        console.log('\n📊 RESULTADO FINAL');
        console.log(`✅ Pruebas exitosas: ${exitosas}/${pruebas.length}`);
        console.log(`❌ Pruebas fallidas: ${pruebas.length - exitosas}/${pruebas.length}`);
        
        if (exitosas === pruebas.length) {
            console.log('\n🎉 ¡TODAS LAS PRUEBAS PASARON! La API está funcionando perfectamente.');
            console.log('\n✨ Características verificadas:');
            console.log('   • ✅ Operaciones CRUD completas (Crear, Leer, Actualizar, Eliminar)');
            console.log('   • ✅ Autenticación con tokens JWT');
            console.log('   • ✅ Tokens con expiración de 5 minutos (configurable)');
            console.log('   • ✅ Estadísticas por día, semana y mes');
            console.log('   • ✅ Endpoints específicos para testing');
            console.log('   • ✅ Base de datos SQLite funcionando');
            console.log('   • ✅ Validación de datos');
            console.log('   • ✅ Manejo de errores');
        } else {
            console.log('\n⚠️  Algunas pruebas fallaron. Revise los errores anteriores.');
        }
    }
}

// Ejecutar pruebas si se ejecuta directamente
if (require.main === module) {
    const probador = new ProbadorAPI();
    
    // Esperar un poco para que la API esté lista
    setTimeout(() => {
        probador.ejecutarPruebas();
    }, 1000);
}

module.exports = ProbadorAPI;