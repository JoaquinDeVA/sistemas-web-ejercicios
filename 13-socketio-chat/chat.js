const { Server } = require('socket.io');
const USUARIOS = require('./usuarios');

const MAX_HISTORICO = 50;
// Histórico en memoria: una lista pública y una por cada pareja de usuarios
const historicos = new Map();

// Clave de la conversación: 'todos' o los dos nombres ordenados
const clave = (de, para) => (para ? [de, para].sort().join('|') : 'todos');

function guardar(mensaje) {
  const k = clave(mensaje.de, mensaje.para);
  const lista = historicos.get(k) || [];
  lista.push(mensaje);
  historicos.set(k, lista.slice(-MAX_HISTORICO));
}

// Mensajes públicos y privados en los que participa el usuario, por orden de envío
function historicoDe(usuario) {
  return [...historicos]
    .filter(([k]) => k === 'todos' || k.split('|').includes(usuario))
    .flatMap(([, lista]) => lista)
    .sort((a, b) => a.fecha - b.fecha);
}

module.exports = function (server, sesion) {
  const io = new Server(server);
  io.engine.use(sesion);

  // Solo pueden conectarse los usuarios con sesión iniciada
  io.use((socket, next) => {
    if (!socket.request.session.usuario) return next(new Error('No autorizado'));
    next();
  });

  io.on('connection', (socket) => {
    const { usuario } = socket.request.session;
    // Sala por usuario (privados) y por sesión (logout)
    socket.join(['usuario:' + usuario, 'sesion:' + socket.request.sessionID]);

    socket.emit('inicio', {
      usuarios: Object.keys(USUARIOS).filter((u) => u !== usuario),
      historico: historicoDe(usuario)
    });

    socket.on('mensaje', (datos) => {
      const texto = typeof datos?.texto === 'string' ? datos.texto.trim().slice(0, 500) : '';
      const para = datos?.para || '';
      if (!texto || (para && (para === usuario || !Object.hasOwn(USUARIOS, para)))) return;

      // El nombre sale de la sesión, nunca de lo que mande el cliente
      const mensaje = { de: usuario, para, texto, fecha: Date.now() };
      guardar(mensaje);
      if (para) io.to(['usuario:' + usuario, 'usuario:' + para]).emit('mensaje', mensaje);
      else io.emit('mensaje', mensaje);
    });
  });

  return io;
};
