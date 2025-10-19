const bcrypt = require('bcryptjs');
const moment = require('moment');

class Usuario {
    constructor(database) {
        this.db = database;
    }


    async crear(userData) {
        return new Promise((resolve, reject) => {
            const { nombre, email, password, telefono = null, direccion = null, fecha_nacimiento = null, genero = null } = userData;
            

            const saltRounds = 10;
            bcrypt.hash(password, saltRounds, (err, hashedPassword) => {
                if (err) {
                    reject(err);
                    return;
                }

                const sql = `
                    INSERT INTO usuarios (nombre, email, password, telefono, direccion, fecha_nacimiento, genero)
                    VALUES (?, ?, ?, ?, ?, ?, ?)
                `;

                this.db.run(sql, [nombre, email, hashedPassword, telefono, direccion, fecha_nacimiento, genero], function(err) {
                    if (err) {
                        reject(err);
                    } else {
                        resolve({
                            id: this.lastID,
                            nombre,
                            email,
                            telefono,
                            direccion,
                            fecha_nacimiento,
                            genero,
                            fecha_registro: moment().format('YYYY-MM-DD HH:mm:ss'),
                            activo: 1
                        });
                    }
                });
            });
        });
    }

    async obtenerTodos() {
        return new Promise((resolve, reject) => {
            const sql = `
                SELECT id, nombre, email, telefono, direccion, fecha_nacimiento, 
                       genero, fecha_registro, activo, ultimo_acceso
                FROM usuarios 
                WHERE activo = 1
                ORDER BY fecha_registro DESC
            `;

            this.db.all(sql, [], (err, rows) => {
                if (err) {
                    reject(err);
                } else {
                    resolve(rows);
                }
            });
        });
    }


    async obtenerPorId(id) {
        return new Promise((resolve, reject) => {
            const sql = `
                SELECT id, nombre, email, telefono, direccion, fecha_nacimiento, 
                       genero, fecha_registro, activo, ultimo_acceso
                FROM usuarios 
                WHERE id = ? AND activo = 1
            `;

            this.db.get(sql, [id], (err, row) => {
                if (err) {
                    reject(err);
                } else {
                    resolve(row);
                }
            });
        });
    }


    async obtenerPorEmail(email) {
        return new Promise((resolve, reject) => {
            const sql = `
                SELECT id, nombre, email, password, telefono, direccion, fecha_nacimiento, 
                       genero, fecha_registro, activo, ultimo_acceso
                FROM usuarios 
                WHERE email = ? AND activo = 1
            `;

            this.db.get(sql, [email], (err, row) => {
                if (err) {
                    reject(err);
                } else {
                    resolve(row);
                }
            });
        });
    }


    async actualizar(id, userData) {
        return new Promise((resolve, reject) => {
            const { nombre, email, telefono, direccion, fecha_nacimiento, genero } = userData;
            
            const sql = `
                UPDATE usuarios 
                SET nombre = ?, email = ?, telefono = ?, direccion = ?, 
                    fecha_nacimiento = ?, genero = ?
                WHERE id = ? AND activo = 1
            `;

            this.db.run(sql, [nombre, email, telefono, direccion, fecha_nacimiento, genero, id], function(err) {
                if (err) {
                    reject(err);
                } else if (this.changes === 0) {
                    reject(new Error('Usuario no encontrado'));
                } else {
                    resolve({ id, ...userData });
                }
            });
        });
    }


    async eliminar(id) {
        return new Promise((resolve, reject) => {
            const sql = `UPDATE usuarios SET activo = 0 WHERE id = ? AND activo = 1`;

            this.db.run(sql, [id], function(err) {
                if (err) {
                    reject(err);
                } else if (this.changes === 0) {
                    reject(new Error('Usuario no encontrado'));
                } else {
                    resolve({ mensaje: 'Usuario eliminado correctamente' });
                }
            });
        });
    }


    async actualizarUltimoAcceso(id) {
        return new Promise((resolve, reject) => {
            const sql = `UPDATE usuarios SET ultimo_acceso = CURRENT_TIMESTAMP WHERE id = ?`;

            this.db.run(sql, [id], function(err) {
                if (err) {
                    reject(err);
                } else {
                    resolve();
                }
            });
        });
    }


    async verificarPassword(password, hashedPassword) {
        return bcrypt.compare(password, hashedPassword);
    }


    async obtenerEstadisticas() {
        return new Promise((resolve, reject) => {
            const sql = `
                SELECT 
                    COUNT(*) as total_usuarios,
                    COUNT(CASE WHEN DATE(fecha_registro) = DATE('now') THEN 1 END) as registros_hoy,
                    COUNT(CASE WHEN DATE(fecha_registro) >= DATE('now', '-7 days') THEN 1 END) as registros_semana,
                    COUNT(CASE WHEN DATE(fecha_registro) >= DATE('now', '-30 days') THEN 1 END) as registros_mes,
                    COUNT(CASE WHEN activo = 1 THEN 1 END) as usuarios_activos,
                    COUNT(CASE WHEN activo = 0 THEN 1 END) as usuarios_inactivos
                FROM usuarios
            `;

            this.db.get(sql, [], (err, row) => {
                if (err) {
                    reject(err);
                } else {
                    resolve(row);
                }
            });
        });
    }


    async obtenerEstadisticasDetalladas() {
        return new Promise((resolve, reject) => {
            const sqlDiario = `
                SELECT DATE(fecha_registro) as fecha, COUNT(*) as cantidad
                FROM usuarios 
                WHERE DATE(fecha_registro) >= DATE('now', '-30 days')
                GROUP BY DATE(fecha_registro)
                ORDER BY fecha DESC
            `;

            const sqlSemanal = `
                SELECT 
                    strftime('%Y-W%W', fecha_registro) as semana,
                    COUNT(*) as cantidad
                FROM usuarios 
                WHERE DATE(fecha_registro) >= DATE('now', '-12 weeks')
                GROUP BY strftime('%Y-W%W', fecha_registro)
                ORDER BY semana DESC
            `;

            const sqlMensual = `
                SELECT 
                    strftime('%Y-%m', fecha_registro) as mes,
                    COUNT(*) as cantidad
                FROM usuarios 
                WHERE DATE(fecha_registro) >= DATE('now', '-12 months')
                GROUP BY strftime('%Y-%m', fecha_registro)
                ORDER BY mes DESC
            `;

            Promise.all([
                new Promise((res, rej) => this.db.all(sqlDiario, [], (err, rows) => err ? rej(err) : res(rows))),
                new Promise((res, rej) => this.db.all(sqlSemanal, [], (err, rows) => err ? rej(err) : res(rows))),
                new Promise((res, rej) => this.db.all(sqlMensual, [], (err, rows) => err ? rej(err) : res(rows)))
            ]).then(([diario, semanal, mensual]) => {
                resolve({
                    diario,
                    semanal,
                    mensual
                });
            }).catch(reject);
        });
    }
}

module.exports = Usuario;