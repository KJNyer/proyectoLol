const pool = require('../db/connection');

async function login(req, res) {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ ok: false, error: 'Faltan credenciales' });

    try {
        const [filas] = await pool.query('SELECT * FROM campeones WHERE email = ?', [email.trim().toLowerCase()]);
        if (filas.length === 0 || password !== filas[0].password) {
            return res.status(401).json({ ok: false, error: 'Credenciales incorrectas' });
        }
        
        req.session.campeon = { id: filas[0].id, nombre: filas[0].nombre, email: filas[0].email };
        res.status(200).json({ ok: true, mensaje: 'Acceso concedido al Nexo', campeon: req.session.campeon });
    } catch (error) {
        res.status(500).json({ ok: false, error: 'Error interno del servidor' });
    }
}

async function logout(req, res) {
    req.session.destroy(() => res.status(200).json({ ok: true, mensaje: 'Sesión cerrada' }));
}

async function verificarSesion(req, res) {
    if (req.session.campeon) return res.status(200).json({ ok: true, activa: true, campeon: req.session.campeon });
    res.status(200).json({ ok: true, activa: false });
}

module.exports = { login, logout, verificarSesion };