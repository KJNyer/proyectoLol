// public/js/login.js
const formLogin    = document.getElementById('form-login');
const inputEmail   = document.getElementById('email');
const inputPass    = document.getElementById('password');
const errorEmail   = document.getElementById('error-email');
const errorPass    = document.getElementById('error-password');
const msgError     = document.getElementById('msg-error');
const btnLogin     = document.getElementById('btn-login');
const togglePass   = document.getElementById('toggle-pass');

// Redirigir al panel si ya hay sesión activa
(async function verificarSesionInicial() {
    try {
        const res  = await fetch('/api/auth/sesion');
        const data = await res.json();
        if (data.ok && data.activa) window.location.href = '/index.html';
    } catch (err) {
        console.log('No se pudo verificar la conexión con el Nexo.');
    }
})();

// Alternar visibilidad de contraseña
togglePass.addEventListener('click', () => {
    const esPassword = inputPass.type === 'password';
    inputPass.type         = esPassword ? 'text' : 'password';
    togglePass.textContent = esPassword ? '🙈' : '👁';
});

// Validaciones
function validarEmail() {
    const valor = inputEmail.value.trim();
    if (!valor) return mostrarError(inputEmail, errorEmail, 'El correo regional es requerido');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(valor)) return mostrarError(inputEmail, errorEmail, 'Formato inválido (ej: ashe@freljord.lol)');
    mostrarOk(inputEmail, errorEmail);
    return true;
}

function validarPassword() {
    const valor = inputPass.value;
    if (!valor) return mostrarError(inputPass, errorPass, 'La contraseña es requerida');
    if (valor.length < 6) return mostrarError(inputPass, errorPass, 'Mínimo 6 caracteres');
    mostrarOk(inputPass, errorPass);
    return true;
}

function mostrarError(input, span, msj) {
    input.classList.add('invalido'); input.classList.remove('valido');
    span.textContent = msj; return false;
}
function mostrarOk(input, span) {
    input.classList.remove('invalido'); input.classList.add('valido');
    span.textContent = '';
}

inputEmail.addEventListener('blur', validarEmail);
inputPass.addEventListener('blur', validarPassword);

// Envío del Login
formLogin.addEventListener('submit', async function(e) {
    e.preventDefault();
    if (!validarEmail() || !validarPassword()) return;

    msgError.classList.add('oculto');
    btnLogin.disabled = true;
    btnLogin.textContent = 'Conectando...';

    try {
        const res = await fetch('/api/auth/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email: inputEmail.value.trim().toLowerCase(), password: inputPass.value })
        });
        const data = await res.json();
        
        if (data.ok) {
            btnLogin.textContent = '✓ Acceso concedido';
            window.location.href = '/index.html';
        } else {
            msgError.textContent = data.error || 'Fallo de autenticación';
            msgError.classList.remove('oculto');
            btnLogin.disabled = false;
            btnLogin.textContent = 'Conectar al Nexo';
        }
    } catch (err) {
        msgError.textContent = 'Error de conexión con el servidor.';
        msgError.classList.remove('oculto');
        btnLogin.disabled = false;
        btnLogin.textContent = 'Conectar al Nexo';
    }
});