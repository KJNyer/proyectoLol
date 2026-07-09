// public/js/app.js
const nombreUsuarioSpan = document.getElementById('nombre-usuario');
const btnLogout         = document.getElementById('btn-logout');
const btnNuevo          = document.getElementById('btn-nuevo');
const msgGlobal         = document.getElementById('msg-global');
const panelFormulario   = document.getElementById('panel-formulario');
const formTitulo        = document.getElementById('form-titulo');
const formUsuario       = document.getElementById('form-usuario');
const inputId           = document.getElementById('usuario-id');
const inputNombre       = document.getElementById('nombre');
const inputEmail        = document.getElementById('email-form');
const inputPassword     = document.getElementById('password-form');
const grupoPassword     = document.getElementById('grupo-password');
const btnGuardar        = document.getElementById('btn-guardar');
const btnCancelar       = document.getElementById('btn-cancelar');
const tbodyUsuarios     = document.getElementById('tbody-usuarios');
const modalOverlay      = document.getElementById('modal-overlay');
const modalTexto        = document.getElementById('modal-texto');
const btnConfirmarElim  = document.getElementById('btn-confirmar-eliminar');

const estado = { campeones: [], idAEliminar: null, modoEdicion: false };

(async function inicializar() {
    await verificarSesion();
    await cargarCampeones();
})();

async function verificarSesion() {
    try {
        const res = await fetch('/api/auth/sesion');
        const data = await res.json();
        if (!data.ok || !data.activa) return window.location.href = '/login.html';
        nombreUsuarioSpan.textContent = `🛡️ Invocador: ${data.campeon.nombre}`;
    } catch (err) { window.location.href = '/login.html'; }
}

async function cargarCampeones() {
    document.getElementById('cargando').classList.remove('oculto');
    document.getElementById('tabla-usuarios').classList.add('oculto');
    try {
        const res = await fetch('/api/campeones'); // Nueva ruta
        const data = await res.json();
        if (data.ok) {
            estado.campeones = data.campeones;
            renderizarTabla(estado.campeones);
        }
    } finally {
        document.getElementById('cargando').classList.add('oculto');
    }
}

function renderizarTabla(campeones) {
    tbodyUsuarios.innerHTML = '';
    if (campeones.length === 0) {
        document.getElementById('sin-usuarios').classList.remove('oculto');
        document.getElementById('tabla-usuarios').classList.add('oculto');
        return;
    }
    document.getElementById('sin-usuarios').classList.add('oculto');
    document.getElementById('tabla-usuarios').classList.remove('oculto');

    campeones.forEach(camp => {
        const tr = document.createElement('tr');
        const fecha = new Date(camp.creado_en).toLocaleDateString('es-CL');
        tr.innerHTML = `
            <td>${camp.id}</td>
            <td>${escapeHTML(camp.nombre)}</td>
            <td>${escapeHTML(camp.email)}</td>
            <td>${fecha}</td>
            <td>
                <div class="acciones-celda">
                    <button class="btn-editar" data-id="${camp.id}" data-nombre="${escapeHTML(camp.nombre)}" data-email="${escapeHTML(camp.email)}">✏️ Editar</button>
                    <button class="btn-eliminar" data-id="${camp.id}" data-nombre="${escapeHTML(camp.nombre)}">🗑️ Eliminar</button>
                </div>
            </td>
        `;
        tbodyUsuarios.appendChild(tr);
    });

    document.querySelectorAll('.btn-editar').forEach(btn => btn.addEventListener('click', () => abrirFormularioEditar(btn.dataset)));
    document.querySelectorAll('.btn-eliminar').forEach(btn => btn.addEventListener('click', () => abrirModalEliminar(btn.dataset.id, btn.dataset.nombre)));
}

function escapeHTML(str) {
    return String(str).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

// Lógica de Formularios y Modal (Simplificada)
function abrirFormularioCrear() {
    estado.modoEdicion = false;
    formTitulo.textContent = '⚔️ Reclutar Nuevo Campeón';
    formUsuario.reset(); inputId.value = '';
    grupoPassword.classList.remove('oculto');
    panelFormulario.classList.remove('oculto');
}

function abrirFormularioEditar(dataset) {
    estado.modoEdicion = true;
    formTitulo.textContent = '✏️ Editar Campeón';
    inputId.value = dataset.id; inputNombre.value = dataset.nombre; inputEmail.value = dataset.email;
    grupoPassword.classList.add('oculto');
    panelFormulario.classList.remove('oculto');
}

btnNuevo.addEventListener('click', abrirFormularioCrear);
btnCancelar.addEventListener('click', () => panelFormulario.classList.add('oculto'));

formUsuario.addEventListener('submit', async (e) => {
    e.preventDefault();
    const datos = { nombre: inputNombre.value.trim(), email: inputEmail.value.trim().toLowerCase() };
    if (!estado.modoEdicion) datos.password = inputPassword.value;

    try {
        const url = estado.modoEdicion ? `/api/campeones/${inputId.value}` : '/api/campeones';
        const method = estado.modoEdicion ? 'PUT' : 'POST';
        
        const res = await fetch(url, { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(datos) });
        const data = await res.json();
        
        if (data.ok) {
            mostrarMensaje('Roster actualizado con éxito', 'exito');
            panelFormulario.classList.add('oculto');
            cargarCampeones();
        } else {
            mostrarMensaje(data.error, 'error');
        }
    } catch (err) { mostrarMensaje('Error al conectar con el servidor', 'error'); }
});

function abrirModalEliminar(id, nombre) {
    estado.idAEliminar = id;
    modalTexto.textContent = `¿Expulsar a "${nombre}" del Roster?`;
    modalOverlay.classList.remove('oculto');
}

btnConfirmarElim.addEventListener('click', async () => {
    try {
        const res = await fetch(`/api/campeones/${estado.idAEliminar}`, { method: 'DELETE' });
        const data = await res.json();
        if (data.ok) {
            mostrarMensaje('Campeón eliminado', 'exito');
            cargarCampeones();
        }
    } finally {
        modalOverlay.classList.add('oculto');
    }
});
document.getElementById('btn-cancelar-modal').addEventListener('click', () => modalOverlay.classList.add('oculto'));

document.getElementById('buscador').addEventListener('input', (e) => {
    const termino = e.target.value.trim().toLowerCase();
    const filtrados = estado.campeones.filter(c => c.nombre.toLowerCase().includes(termino) || c.email.toLowerCase().includes(termino));
    renderizarTabla(filtrados);
});

btnLogout.addEventListener('click', async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    window.location.href = '/login.html';
});

function mostrarMensaje(texto, tipo) {
    msgGlobal.textContent = texto;
    msgGlobal.className = `msg-global ${tipo === 'exito' ? 'exito' : 'error-msg'}`;
    msgGlobal.classList.remove('oculto');
    setTimeout(() => msgGlobal.classList.add('oculto'), 4000);
}