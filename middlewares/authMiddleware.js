function soloAutenticado(req, res, next) {
    // Verificamos si existe la sesión del campeón
    if (!req.session.campeon) {
        return res.status(401).json({
            ok: false,
            error: 'Debes iniciar sesión en el Portal Hextech para acceder'
        });
    }
    next();
}

module.exports = { soloAutenticado };