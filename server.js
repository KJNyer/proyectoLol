const express = require('express');
const session = require('express-session');
const cors    = require('cors');
const path    = require('path');

const authRoutes    = require('./routes/authRoutes');
const campeonRoutes = require('./routes/campeonRoutes');

const app  = express();
const PORT = 3000;

app.use(cors({ origin: 'http://localhost:3000', credentials: true }));
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

app.use(session({
    secret:            'clave-hextech-2024',
    resave:            false,
    saveUninitialized: false,
    cookie: { httpOnly: true, secure: false, maxAge: 1000 * 60 * 60 * 8 }
}));

app.use('/api/auth',      authRoutes);
app.use('/api/campeones', campeonRoutes);

app.get('/', (req, res) => {
    res.redirect('/login.html');
});

app.listen(PORT, () => {
    console.log(`⚔️ Servidor Hextech iniciado en http://localhost:${PORT}`);
});