const jwt = require('jsonwebtoken');
const moment = require('moment');

class Token {
    constructor(database) {
        this.db = database;
        this.secretKey = 'api_usuarios_secret_key_2024';
        this.expiracionMinutos = 5;
    }

    async crearToken(usuarioId, datosUsuario = {}) {
        return new Promise((resolve, reject) => {
            // Payload del token
            const payload = {
                usuarioId: usuarioId,
                email: datosUsuario.email,
                nombre: datosUsuario.nombre,
                iat: Math.floor(Date.now() / 1000),
                exp: Math.floor(Date.now() / 1000) + (this.expiracionMinutos * 60)
            };

            const token = jwt.sign(payload, this.secretKey);
            
            const expiracion = moment().add(this.expiracionMinutos, 'minutes').format('YYYY-MM-DD HH:mm:ss');

            const sql = `
                INSERT INTO tokens (usuario_id, token, expiracion)
                VALUES (?, ?, ?)
            `;

            this.db.run(sql, [usuarioId, token, expiracion], function(err) {
                if (err) {
                    reject(err);
                } else {
                    resolve({
                        token: token,
                        expiracion: expiracion,
                        expira_en_minutos: this.expiracionMinutos
                    });
                }
            }.bind(this));
        });
    }

    async validarToken(token) {
        return new Promise((resolve, reject) => {
            try {
                const decoded = jwt.verify(token, this.secretKey);
                
                const sql = `
                    SELECT t.*, u.nombre, u.email 
                    FROM tokens t
                    JOIN usuarios u ON t.usuario_id = u.id
                    WHERE t.token = ? AND t.activo = 1 AND t.expiracion > CURRENT_TIMESTAMP
                `;

                this.db.get(sql, [token], (err, row) => {
                    if (err) {
                        reject(err);
                    } else if (!row) {
                        reject(new Error('Token inválido o expirado'));
                    } else {
                        resolve({
                            valido: true,
                            usuario: {
                                id: row.usuario_id,
                                nombre: row.nombre,
                                email: row.email
                            },
                            expiracion: row.expiracion
                        });
                    }
                });
            } catch (error) {
                reject(new Error('Token inválido'));
            }
        });
    }

    async invalidarToken(token) {
        return new Promise((resolve, reject) => {
            const sql = `UPDATE tokens SET activo = 0 WHERE token = ?`;

            this.db.run(sql, [token], function(err) {
                if (err) {
                    reject(err);
                } else {
                    resolve({ mensaje: 'Token invalidado correctamente' });
                }
            });
        });
    }

    async invalidarTokensUsuario(usuarioId) {
        return new Promise((resolve, reject) => {
            const sql = `UPDATE tokens SET activo = 0 WHERE usuario_id = ?`;

            this.db.run(sql, [usuarioId], function(err) {
                if (err) {
                    reject(err);
                } else {
                    resolve({ mensaje: 'Todos los tokens del usuario invalidados' });
                }
            });
        });
    }


    async limpiarTokensExpirados() {
        return new Promise((resolve, reject) => {
            const sql = `DELETE FROM tokens WHERE expiracion < CURRENT_TIMESTAMP`;

            this.db.run(sql, [], function(err) {
                if (err) {
                    reject(err);
                } else {
                    resolve({ 
                        mensaje: 'Tokens expirados eliminados',
                        cantidad_eliminados: this.changes 
                    });
                }
            });
        });
    }


    async renovarToken(token) {
        try {

            const validacion = await this.validarToken(token);
            
            if (validacion.valido) {

                await this.invalidarToken(token);

                return await this.crearToken(validacion.usuario.id, validacion.usuario);
            }
        } catch (error) {
            throw new Error('No se puede renovar un token inválido');
        }
    }

    async obtenerInfoToken(token) {
        return new Promise((resolve, reject) => {
            const sql = `
                SELECT t.*, u.nombre, u.email 
                FROM tokens t
                JOIN usuarios u ON t.usuario_id = u.id
                WHERE t.token = ?
            `;

            this.db.get(sql, [token], (err, row) => {
                if (err) {
                    reject(err);
                } else if (!row) {
                    reject(new Error('Token no encontrado'));
                } else {
                    const ahora = moment();
                    const expiracion = moment(row.expiracion);
                    const minutosRestantes = expiracion.diff(ahora, 'minutes');

                    resolve({
                        usuario: {
                            id: row.usuario_id,
                            nombre: row.nombre,
                            email: row.email
                        },
                        fecha_creacion: row.fecha_creacion,
                        expiracion: row.expiracion,
                        activo: row.activo === 1,
                        expirado: minutosRestantes <= 0,
                        minutos_restantes: Math.max(0, minutosRestantes)
                    });
                }
            });
        });
    }


    configurarExpiracion(minutos) {
        this.expiracionMinutos = minutos;
        return { 
            mensaje: `Tiempo de expiración configurado a ${minutos} minutos` 
        };
    }


    obtenerConfiguracion() {
        return {
            expiracion_minutos: this.expiracionMinutos,
            algoritmo_jwt: 'HS256'
        };
    }
}

module.exports = Token;