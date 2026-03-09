// database.js — Conexión a MySQL
require('dotenv').config();
const mysql = require('mysql2/promise');

const pool = mysql.createPool({
    host              : process.env.DB_HOST,
    port              : process.env.DB_PORT,
    user              : process.env.DB_USER,
    password          : process.env.DB_PASSWORD,
    database          : process.env.DB_NAME,
    waitForConnections: true,
    connectionLimit   : 10,
    queueLimit        : 0
});

// Verificar conexión al iniciar
pool.getConnection()
    .then(conn => {
        console.log('Conectado a la BD');
        conn.release();
    })
    .catch(err => {
        console.error('Error al conectar a la BD:', err.message);
        process.exit(1);
    });

module.exports = pool;