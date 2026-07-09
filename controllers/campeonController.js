const pool = require('../db/connection');

async function listarCampeones(req, res) {
    try {
        const [campeones] = await pool.query('SELECT id, nombre, email, creado_en FROM campeones ORDER BY creado_en DESC');
        res.status(200).json({ ok: true, campeones });
    } catch (error) {
        res.status(500).json({ ok: false, error: 'Error al obtener el roster' });
    }
}

async function crearCampeon(req, res) {
    const { nombre, email, password } = req.body;
    if (!nombre || !email || !password) return res.status(400).json({ ok: false, error: 'Datos incompletos' });

    try {
        const [existente] = await pool.query('SELECT id FROM campeones WHERE email = ?', [email.trim().toLowerCase()]);
        if (existente.length > 0) return res.status(409).json({ ok: false, error: 'Este email ya está registrado' });

        await pool.query(
            'INSERT INTO campeones (nombre, email, password) VALUES (?, ?, ?)',
            [nombre.trim(), email.trim().toLowerCase(), password]
        );
        res.status(201).json({ ok: true, mensaje: 'Campeón reclutado exitosamente' });
    } catch (error) {
        res.status(500).json({ ok: false, error: 'Error al reclutar' });
    }
}

// ... Recuerda agregar aquí actualizarCampeon, eliminarCampeon y obtenerCampeon igual que en el original ...

module.exports = { listarCampeones, crearCampeon }; // exportar todas las funciones