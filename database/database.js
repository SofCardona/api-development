const sqlite3 = require('sqlite3').verbose();
const path = require('path');

// Ruta de la base de datos
const dbPath = path.join(__dirname, 'usuarios.db');

/**
 * Clase para manejar la conexión y operaciones de base de datos
 */
class Database {
    constructor() {
        this.db = null;
    }

    /**
     * Conecta a la base de datos SQLite
     */
    connect() {
        return new Promise((resolve, reject) => {
            this.db = new sqlite3.Database(dbPath, (err) => {
                if (err) {
                    console.error('Error al conectar con la base de datos:', err.message);
                    reject(err);
                } else {
                    console.log('Conectado a la base de datos SQLite');
                    this.createTables().then(resolve).catch(reject);
                }
            });
        });
    }

    /**
     * Crea las tablas necesarias para la aplicación
     */
    createTables() {
        return new Promise((resolve, reject) => {
            // Tabla de usuarios
            const createUsersTable = `
                CREATE TABLE IF NOT EXISTS usuarios (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    nombre TEXT NOT NULL,
                    email TEXT UNIQUE NOT NULL,
                    password TEXT NOT NULL,
                    fecha_registro DATETIME DEFAULT CURRENT_TIMESTAMP,
                    activo BOOLEAN DEFAULT 1,
                    telefono TEXT,
                    direccion TEXT,
                    fecha_nacimiento DATE,
                    genero TEXT CHECK(genero IN ('M', 'F', 'Otro')),
                    ultimo_acceso DATETIME
                )
            `;

            // Tabla de tokens de acceso
            const createTokensTable = `
                CREATE TABLE IF NOT EXISTS tokens (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    usuario_id INTEGER NOT NULL,
                    token TEXT UNIQUE NOT NULL,
                    expiracion DATETIME NOT NULL,
                    activo BOOLEAN DEFAULT 1,
                    fecha_creacion DATETIME DEFAULT CURRENT_TIMESTAMP,
                    FOREIGN KEY (usuario_id) REFERENCES usuarios (id) ON DELETE CASCADE
                )
            `;

            // Tabla de sesiones para seguimiento
            const createSessionsTable = `
                CREATE TABLE IF NOT EXISTS sesiones (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    usuario_id INTEGER NOT NULL,
                    fecha_inicio DATETIME DEFAULT CURRENT_TIMESTAMP,
                    fecha_fin DATETIME,
                    ip_address TEXT,
                    user_agent TEXT,
                    FOREIGN KEY (usuario_id) REFERENCES usuarios (id) ON DELETE CASCADE
                )
            `;

            this.db.serialize(() => {
                this.db.run(createUsersTable, (err) => {
                    if (err) {
                        console.error('Error al crear tabla usuarios:', err.message);
                        reject(err);
                        return;
                    }
                });

                this.db.run(createTokensTable, (err) => {
                    if (err) {
                        console.error('Error al crear tabla tokens:', err.message);
                        reject(err);
                        return;
                    }
                });

                this.db.run(createSessionsTable, (err) => {
                    if (err) {
                        console.error('Error al crear tabla sesiones:', err.message);
                        reject(err);
                        return;
                    }
                    console.log('Todas las tablas creadas correctamente');
                    resolve();
                });
            });
        });
    }

    /**
     * Obtiene la instancia de la base de datos
     */
    getDatabase() {
        return this.db;
    }

    /**
     * Cierra la conexión a la base de datos
     */
    close() {
        return new Promise((resolve, reject) => {
            if (this.db) {
                this.db.close((err) => {
                    if (err) {
                        console.error('Error al cerrar la base de datos:', err.message);
                        reject(err);
                    } else {
                        console.log('Conexión a la base de datos cerrada');
                        resolve();
                    }
                });
            } else {
                resolve();
            }
        });
    }
}

module.exports = Database;