const mysql2 = require('mysql2/promise');

const pool = mysql2.createPool({
    host:     'localhost',
    user:     'root',
    password: '',
    database: 'crud_lol_db',
    waitForConnections: true,
    connectionLimit:    10,
    queueLimit:         0
});

pool.getConnection()
    .then(conn => {
        console.log('✅ Conexión al Nexo (MySQL) establecida.');
        conn.release();
    })
    .catch(err => {
        console.error('❌ Error al conectar con el Nexo:', err.message);
        process.exit(1);
    });

module.exports = pool;