const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const path = require('path');


const Database = require('./database/database');
const Usuario = require('./src/models/Usuario');
const Token = require('./src/models/Token');
const { validarToken, validarTokenOpcional } = require('./src/middleware/auth');


const UsuarioController = require('./src/controllers/UsuarioController');
const EstadisticasController = require('./src/controllers/EstadisticasController');
const TestingController = require('./src/controllers/TestingController');


const crearRutasUsuarios = require('./src/routes/usuarios');
const crearRutasAuth = require('./src/routes/auth');
const crearRutasEstadisticas = require('./src/routes/estadisticas');
const crearRutasTesting = require('./src/routes/testing');

class ApiGestionUsuarios {
    constructor() {
        this.app = express();
        this.puerto = process.env.PORT || 3000;
        this.database = null;
        this.usuarioModel = null;
        this.tokenModel = null;
        this.controllers = {};
        this.authMiddleware = {};
    }


    async inicializar() {
        try {
            console.log('🚀 Iniciando API de Gestión de Usuarios...');
            
   
            await this.conectarBaseDatos();
            

            this.inicializarModelos();
            

            this.configurarMiddleware();
            
  
            this.inicializarControladores();
            

            this.configurarRutas();
            

            this.configurarManejadorErrores();
            
            console.log('✅ API inicializada correctamente');
            
        } catch (error) {
            console.error('❌ Error al inicializar la API:', error);
            process.exit(1);
        }
    }


    async conectarBaseDatos() {
        try {
            console.log('📊 Conectando a la base de datos...');
            this.database = new Database();
            await this.database.connect();
            console.log('✅ Base de datos conectada');
        } catch (error) {
            console.error('❌ Error al conectar la base de datos:', error);
            throw error;
        }
    }


    inicializarModelos() {
        console.log('🏗️  Inicializando modelos...');
        const db = this.database.getDatabase();
        
        this.usuarioModel = new Usuario(db);
        this.tokenModel = new Token(db);
        
        console.log('✅ Modelos inicializados');
    }

 
    configurarMiddleware() {
        console.log('⚙️  Configurando middleware...');
        

        this.app.use(helmet({
            contentSecurityPolicy: false,
            crossOriginEmbedderPolicy: false
        }));
        

        this.app.use(cors({
            origin: true,
            credentials: true,
            methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
            allowedHeaders: ['Content-Type', 'Authorization']
        }));
        

        const limiter = rateLimit({
            windowMs: 15 * 60 * 1000,
            max: 100,
            message: {
                error: 'Demasiadas peticiones',
                mensaje: 'Ha excedido el límite de peticiones. Intente nuevamente en 15 minutos.'
            },
            standardHeaders: true,
            legacyHeaders: false
        });
        this.app.use('/api/', limiter);
        

        this.app.use(express.json({ limit: '10mb' }));
        this.app.use(express.urlencoded({ extended: true, limit: '10mb' }));
        

        this.app.use((req, res, next) => {
            const timestamp = new Date().toISOString();
            console.log(`${timestamp} - ${req.method} ${req.path} - IP: ${req.ip}`);
            next();
        });
        

        this.authMiddleware = {
            validarToken: validarToken(this.tokenModel),
            validarTokenOpcional: validarTokenOpcional(this.tokenModel)
        };
        
        console.log('✅ Middleware configurado');
    }


    inicializarControladores() {
        console.log('🎮 Inicializando controladores...');
        
        this.controllers = {
            usuario: new UsuarioController(this.usuarioModel, this.tokenModel),
            estadisticas: new EstadisticasController(this.usuarioModel, this.tokenModel),
            testing: new TestingController(this.usuarioModel, this.tokenModel, this.database.getDatabase())
        };
        
        console.log('✅ Controladores inicializados');
    }


    configurarRutas() {
        console.log('🛣️  Configurando rutas...');
        

        this.app.get('/', (req, res) => {
            res.json({
                mensaje: '¡Bienvenido a la API de Gestión de Usuarios!',
                version: '1.0.0',
                descripcion: 'API completa para gestión de usuarios con autenticación y estadísticas',
                características: [
                    'Operaciones CRUD de usuarios',
                    'Autenticación con tokens JWT',
                    'Estadísticas detalladas',
                    'Endpoints de testing',
                    'Base de datos SQLite',
                    'Validación de datos',
                    'Rate limiting',
                    'Seguridad con Helmet y CORS'
                ],
                endpoints_principales: {
                    usuarios: '/api/usuarios',
                    autenticacion: '/api/auth',
                    estadisticas: '/api/estadisticas',
                    testing: '/api/testing'
                },
                documentacion: '/api/testing/endpoints',
                autor: 'Sofia',
                fecha: new Date().toISOString()
            });
        });
        

        this.app.use('/api/usuarios', crearRutasUsuarios(this.controllers.usuario, this.authMiddleware));
        this.app.use('/api/auth', crearRutasAuth(this.controllers.usuario, this.tokenModel, this.authMiddleware));
        this.app.use('/api/estadisticas', crearRutasEstadisticas(this.controllers.estadisticas, this.authMiddleware));
        this.app.use('/api/testing', crearRutasTesting(this.controllers.testing, this.authMiddleware));
        

        this.app.use('*', (req, res) => {
            res.status(404).json({
                error: 'Endpoint no encontrado',
                mensaje: `La ruta ${req.originalUrl} no existe`,
                endpoints_disponibles: {
                    root: '/',
                    usuarios: '/api/usuarios',
                    autenticacion: '/api/auth',
                    estadisticas: '/api/estadisticas',
                    testing: '/api/testing',
                    documentacion: '/api/testing/endpoints'
                }
            });
        });
        
        console.log('✅ Rutas configuradas');
    }


    configurarManejadorErrores() {
        console.log('🛡️  Configurando manejo de errores...');
        

        this.app.use((error, req, res, next) => {
            if (error instanceof SyntaxError && error.status === 400 && 'body' in error) {
                return res.status(400).json({
                    error: 'JSON malformado',
                    mensaje: 'El contenido de la petición no es un JSON válido'
                });
            }
            next(error);
        });
        

        this.app.use((error, req, res, next) => {
            console.error('❌ Error no manejado:', error);
            
            res.status(500).json({
                error: 'Error interno del servidor',
                mensaje: 'Ha ocurrido un error inesperado',
                timestamp: new Date().toISOString()
            });
        });
        
        console.log('✅ Manejo de errores configurado');
    }


    async iniciarServidor() {
        return new Promise((resolve, reject) => {
            try {
                const servidor = this.app.listen(this.puerto, () => {
                    console.log('\n🎉 ¡API de Gestión de Usuarios iniciada exitosamente!');
                    console.log(`📡 Servidor ejecutándose en http://localhost:${this.puerto}`);
                    console.log(`📚 Documentación disponible en http://localhost:${this.puerto}/api/testing/endpoints`);
                    console.log(`🔍 Estado de la API: http://localhost:${this.puerto}/api/testing/estado`);
                    console.log('\n📋 Endpoints principales:');
                    console.log(`   • Usuarios: http://localhost:${this.puerto}/api/usuarios`);
                    console.log(`   • Autenticación: http://localhost:${this.puerto}/api/auth`);
                    console.log(`   • Estadísticas: http://localhost:${this.puerto}/api/estadisticas`);
                    console.log(`   • Testing: http://localhost:${this.puerto}/api/testing`);
                    console.log('\n✨ La API está lista para recibir peticiones ✨\n');
                    
                    resolve(servidor);
                });
                
                servidor.on('error', (error) => {
                    if (error.code === 'EADDRINUSE') {
                        console.error(`❌ Error: El puerto ${this.puerto} ya está en uso`);
                        console.log('💡 Intente con un puerto diferente usando: PORT=3001 npm start');
                    } else {
                        console.error('❌ Error al iniciar el servidor:', error);
                    }
                    reject(error);
                });
                
            } catch (error) {
                console.error('❌ Error al configurar el servidor:', error);
                reject(error);
            }
        });
    }


    async detener() {
        console.log('\n🛑 Deteniendo la API...');
        
        try {
            if (this.database) {
                await this.database.close();
                console.log('✅ Base de datos desconectada');
            }
            console.log('✅ API detenida correctamente');
        } catch (error) {
            console.error('❌ Error al detener la API:', error);
        }
    }
}


async function main() {
    const api = new ApiGestionUsuarios();
    
    try {
        await api.inicializar();
        await api.iniciarServidor();
        

        process.on('SIGINT', async () => {
            console.log('\n📡 Señal SIGINT recibida');
            await api.detener();
            process.exit(0);
        });
        
        process.on('SIGTERM', async () => {
            console.log('\n📡 Señal SIGTERM recibida');
            await api.detener();
            process.exit(0);
        });
        
    } catch (error) {
        console.error('❌ Error fatal al iniciar la aplicación:', error);
        process.exit(1);
    }
}


if (require.main === module) {
    main();
}

module.exports = ApiGestionUsuarios;