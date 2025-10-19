const Token = require('../models/Token');

/**
 * Middleware para validar token de acceso
 */
const validarToken = (tokenModel) => {
    return async (req, res, next) => {
        try {
            // Obtener token del header Authorization
            const authHeader = req.headers.authorization;
            
            if (!authHeader) {
                return res.status(401).json({
                    error: 'Token de acceso requerido',
                    mensaje: 'Debe incluir el header Authorization con el token'
                });
            }

            // Extraer token (formato: "Bearer TOKEN")
            const token = authHeader.startsWith('Bearer ') 
                ? authHeader.slice(7) 
                : authHeader;

            if (!token) {
                return res.status(401).json({
                    error: 'Token de acceso inválido',
                    mensaje: 'Formato de token incorrecto'
                });
            }

            // Validar token
            const validacion = await tokenModel.validarToken(token);
            
            if (validacion.valido) {
                // Agregar información del usuario a la request
                req.usuario = validacion.usuario;
                req.token = token;
                next();
            } else {
                return res.status(401).json({
                    error: 'Token inválido o expirado',
                    mensaje: 'El token proporcionado no es válido'
                });
            }

        } catch (error) {
            return res.status(401).json({
                error: 'Error de autenticación',
                mensaje: error.message
            });
        }
    };
};

/**
 * Middleware opcional para validar token
 */
const validarTokenOpcional = (tokenModel) => {
    return async (req, res, next) => {
        try {
            const authHeader = req.headers.authorization;
            
            if (authHeader) {
                const token = authHeader.startsWith('Bearer ') 
                    ? authHeader.slice(7) 
                    : authHeader;

                if (token) {
                    try {
                        const validacion = await tokenModel.validarToken(token);
                        if (validacion.valido) {
                            req.usuario = validacion.usuario;
                            req.token = token;
                        }
                    } catch (error) {
                        console.log('Token opcional inválido:', error.message);
                    }
                }
            }
            
            next();
        } catch (error) {
            next();
        }
    };
};

module.exports = {
    validarToken,
    validarTokenOpcional
};