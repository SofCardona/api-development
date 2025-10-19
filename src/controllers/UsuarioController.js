const Joi = require('joi');

class UsuarioController {
    constructor(usuarioModel, tokenModel) {
        this.usuarioModel = usuarioModel;
        this.tokenModel = tokenModel;
    }

    /**
     * Esquema de validación para crear usuario
     */
    get esquemaCrearUsuario() {
        return Joi.object({
            nombre: Joi.string().min(2).max(100).required(),
            email: Joi.string().email().required(),
            password: Joi.string().min(6).max(100).required(),
            telefono: Joi.string().allow(null, ''),
            direccion: Joi.string().allow(null, ''),
            fecha_nacimiento: Joi.date().allow(null, ''),
            genero: Joi.string().valid('M', 'F', 'Otro').allow(null, '')
        });
    }

    /**
     * Esquema de validación para actualizar usuario
     */
    get esquemaActualizarUsuario() {
        return Joi.object({
            nombre: Joi.string().min(2).max(100),
            email: Joi.string().email(),
            telefono: Joi.string().allow(null, ''),
            direccion: Joi.string().allow(null, ''),
            fecha_nacimiento: Joi.date().allow(null, ''),
            genero: Joi.string().valid('M', 'F', 'Otro').allow(null, '')
        });
    }

    /**
     * Esquema de validación para login
     */
    get esquemaLogin() {
        return Joi.object({
            email: Joi.string().email().required(),
            password: Joi.string().required()
        });
    }

    /**
     * Crear un nuevo usuario
     */
    async crearUsuario(req, res) {
        try {
            // Validar datos de entrada
            const { error, value } = this.esquemaCrearUsuario.validate(req.body);
            
            if (error) {
                return res.status(400).json({
                    error: 'Datos inválidos',
                    detalles: error.details.map(d => d.message)
                });
            }

            // Verificar si el email ya existe
            const usuarioExistente = await this.usuarioModel.obtenerPorEmail(value.email);
            if (usuarioExistente) {
                return res.status(400).json({
                    error: 'Email ya registrado',
                    mensaje: 'Ya existe un usuario con este email'
                });
            }

            // Crear usuario
            const nuevoUsuario = await this.usuarioModel.crear(value);

            res.status(201).json({
                mensaje: 'Usuario creado exitosamente',
                usuario: nuevoUsuario
            });

        } catch (error) {
            console.error('Error al crear usuario:', error);
            res.status(500).json({
                error: 'Error interno del servidor',
                mensaje: 'No se pudo crear el usuario'
            });
        }
    }

    /**
     * Obtener todos los usuarios
     */
    async obtenerUsuarios(req, res) {
        try {
            const usuarios = await this.usuarioModel.obtenerTodos();

            res.json({
                mensaje: 'Usuarios obtenidos exitosamente',
                cantidad: usuarios.length,
                usuarios: usuarios
            });

        } catch (error) {
            console.error('Error al obtener usuarios:', error);
            res.status(500).json({
                error: 'Error interno del servidor',
                mensaje: 'No se pudieron obtener los usuarios'
            });
        }
    }

    /**
     * Obtener usuario por ID
     */
    async obtenerUsuarioPorId(req, res) {
        try {
            const { id } = req.params;

            if (!id || isNaN(id)) {
                return res.status(400).json({
                    error: 'ID inválido',
                    mensaje: 'Debe proporcionar un ID válido'
                });
            }

            const usuario = await this.usuarioModel.obtenerPorId(parseInt(id));

            if (!usuario) {
                return res.status(404).json({
                    error: 'Usuario no encontrado',
                    mensaje: 'No existe un usuario con el ID proporcionado'
                });
            }

            res.json({
                mensaje: 'Usuario obtenido exitosamente',
                usuario: usuario
            });

        } catch (error) {
            console.error('Error al obtener usuario:', error);
            res.status(500).json({
                error: 'Error interno del servidor',
                mensaje: 'No se pudo obtener el usuario'
            });
        }
    }

    /**
     * Actualizar usuario
     */
    async actualizarUsuario(req, res) {
        try {
            const { id } = req.params;

            if (!id || isNaN(id)) {
                return res.status(400).json({
                    error: 'ID inválido',
                    mensaje: 'Debe proporcionar un ID válido'
                });
            }

            // Validar datos de entrada
            const { error, value } = this.esquemaActualizarUsuario.validate(req.body);
            
            if (error) {
                return res.status(400).json({
                    error: 'Datos inválidos',
                    detalles: error.details.map(d => d.message)
                });
            }

            // Verificar si el email ya existe (si se está actualizando)
            if (value.email) {
                const usuarioExistente = await this.usuarioModel.obtenerPorEmail(value.email);
                if (usuarioExistente && usuarioExistente.id !== parseInt(id)) {
                    return res.status(400).json({
                        error: 'Email ya registrado',
                        mensaje: 'Ya existe otro usuario con este email'
                    });
                }
            }

            // Actualizar usuario
            const usuarioActualizado = await this.usuarioModel.actualizar(parseInt(id), value);

            res.json({
                mensaje: 'Usuario actualizado exitosamente',
                usuario: usuarioActualizado
            });

        } catch (error) {
            if (error.message === 'Usuario no encontrado') {
                return res.status(404).json({
                    error: 'Usuario no encontrado',
                    mensaje: 'No existe un usuario con el ID proporcionado'
                });
            }

            console.error('Error al actualizar usuario:', error);
            res.status(500).json({
                error: 'Error interno del servidor',
                mensaje: 'No se pudo actualizar el usuario'
            });
        }
    }

    /**
     * Eliminar usuario
     */
    async eliminarUsuario(req, res) {
        try {
            const { id } = req.params;

            if (!id || isNaN(id)) {
                return res.status(400).json({
                    error: 'ID inválido',
                    mensaje: 'Debe proporcionar un ID válido'
                });
            }

            // Eliminar usuario (soft delete)
            await this.usuarioModel.eliminar(parseInt(id));

            // Invalidar todos los tokens del usuario
            await this.tokenModel.invalidarTokensUsuario(parseInt(id));

            res.json({
                mensaje: 'Usuario eliminado exitosamente'
            });

        } catch (error) {
            if (error.message === 'Usuario no encontrado') {
                return res.status(404).json({
                    error: 'Usuario no encontrado',
                    mensaje: 'No existe un usuario con el ID proporcionado'
                });
            }

            console.error('Error al eliminar usuario:', error);
            res.status(500).json({
                error: 'Error interno del servidor',
                mensaje: 'No se pudo eliminar el usuario'
            });
        }
    }

    /**
     * Login de usuario
     */
    async loginUsuario(req, res) {
        try {
            // Validar datos de entrada
            const { error, value } = this.esquemaLogin.validate(req.body);
            
            if (error) {
                return res.status(400).json({
                    error: 'Datos inválidos',
                    detalles: error.details.map(d => d.message)
                });
            }

            const { email, password } = value;

            // Buscar usuario por email
            const usuario = await this.usuarioModel.obtenerPorEmail(email);
            
            if (!usuario) {
                return res.status(401).json({
                    error: 'Credenciales inválidas',
                    mensaje: 'Email o contraseña incorrectos'
                });
            }

            // Verificar contraseña
            const passwordValido = await this.usuarioModel.verificarPassword(password, usuario.password);
            
            if (!passwordValido) {
                return res.status(401).json({
                    error: 'Credenciales inválidas',
                    mensaje: 'Email o contraseña incorrectos'
                });
            }

            // Actualizar último acceso
            await this.usuarioModel.actualizarUltimoAcceso(usuario.id);

            // Crear token de acceso
            const tokenData = await this.tokenModel.crearToken(usuario.id, {
                email: usuario.email,
                nombre: usuario.nombre
            });

            res.json({
                mensaje: 'Login exitoso',
                usuario: {
                    id: usuario.id,
                    nombre: usuario.nombre,
                    email: usuario.email
                },
                token: tokenData.token,
                expiracion: tokenData.expiracion,
                expira_en_minutos: tokenData.expira_en_minutos
            });

        } catch (error) {
            console.error('Error en login:', error);
            res.status(500).json({
                error: 'Error interno del servidor',
                mensaje: 'No se pudo realizar el login'
            });
        }
    }

    /**
     * Logout de usuario
     */
    async logoutUsuario(req, res) {
        try {
            const token = req.token;

            if (token) {
                await this.tokenModel.invalidarToken(token);
            }

            res.json({
                mensaje: 'Logout exitoso'
            });

        } catch (error) {
            console.error('Error en logout:', error);
            res.status(500).json({
                error: 'Error interno del servidor',
                mensaje: 'No se pudo realizar el logout'
            });
        }
    }

    /**
     * Obtener perfil del usuario autenticado
     */
    async obtenerPerfil(req, res) {
        try {
            const usuario = await this.usuarioModel.obtenerPorId(req.usuario.id);

            if (!usuario) {
                return res.status(404).json({
                    error: 'Usuario no encontrado',
                    mensaje: 'El usuario autenticado no existe'
                });
            }

            res.json({
                mensaje: 'Perfil obtenido exitosamente',
                usuario: usuario
            });

        } catch (error) {
            console.error('Error al obtener perfil:', error);
            res.status(500).json({
                error: 'Error interno del servidor',
                mensaje: 'No se pudo obtener el perfil'
            });
        }
    }
}

module.exports = UsuarioController;