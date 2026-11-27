const chat = document.getElementById('chat');
const lista = document.getElementById('mensajes');
const destinatario = document.getElementById('destinatario');
const texto = document.getElementById('texto');

// Recuerda si el chat estaba abierto al cambiar de página
chat.open = sessionStorage.getItem('chatAbierto') === 'si';
chat.addEventListener('toggle', () => {
  sessionStorage.setItem('chatAbierto', chat.open ? 'si' : 'no');
  lista.scrollTop = lista.scrollHeight;
});

function pintar({ de, para, texto, fecha }) {
  const li = document.createElement('li');
  const hora = new Date(fecha).toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' });
  const privado = para ? ` → ${para} (privado)` : '';
  // textContent evita que un mensaje inyecte HTML
  li.textContent = `[${hora}] ${de}${privado}: ${texto}`;
  if (para) li.className = 'privado';
  lista.appendChild(li);
  lista.scrollTop = lista.scrollHeight;
}

const socket = io();

// Se recibe al conectar y al reconectar
socket.on('inicio', ({ usuarios, historico }) => {
  const elegido = destinatario.value;
  destinatario.replaceChildren(new Option('Todos', ''), ...usuarios.map((u) => new Option(u, u)));
  destinatario.value = elegido;
  lista.replaceChildren();
  historico.forEach(pintar);
});

socket.on('mensaje', pintar);

// Sin sesión (logout en otra pestaña o servidor reiniciado) se oculta el chat
socket.on('disconnect', (motivo) => { if (motivo === 'io server disconnect') chat.remove(); });
socket.on('connect_error', () => { if (!socket.active) chat.remove(); });

document.getElementById('enviar').addEventListener('submit', (e) => {
  e.preventDefault();
  socket.emit('mensaje', { texto: texto.value, para: destinatario.value });
  texto.value = '';
});
