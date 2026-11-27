var express = require('express');
var router = express.Router();
const USUARIOS = require('../usuarios');

// El scraper del ejercicio 11 sirve el estado de los productos vigilados
const URL_SCRAPER = 'http://localhost:3001';

async function cargarProductos() {
  try {
    const res = await fetch(URL_SCRAPER);
    return await res.json();
  } catch (err) {
    return null;
  }
}

const ETIQUETAS = { InStock: 'Disponible', OutOfStock: 'Agotado', PreOrder: 'Reserva', SoldOut: 'Agotado' };
const etiqueta = (d) => ETIQUETAS[d] || d;

/* GET home page. */
router.get('/', async function(req, res, next) {
  const productos = await cargarProductos();
  res.render('index', { title: 'Vigilante de stock', productos, etiqueta });
});

/* GET login page. */
router.get('/login', function(req, res, next) {
  res.render('login', { title: 'Login' });
});

router.post('/login', function(req, res, next) {
  const { usuario, clave } = req.body;
  if (Object.hasOwn(USUARIOS, usuario) && USUARIOS[usuario] === clave) {
    req.session.usuario = usuario;
    return res.redirect('/privada');
  }
  res.status(401).render('login', { title: 'Login', error: 'Usuario o contraseña incorrectos' });
});

router.get('/logout', function(req, res, next) {
  // Cierra también los sockets abiertos con esta sesión (otras pestañas)
  req.app.get('io').in('sesion:' + req.sessionID).disconnectSockets();
  req.session.destroy(() => res.redirect('/'));
});

/* Página restringida: solo con sesión iniciada */
router.get('/privada', async function(req, res, next) {
  if (!req.session.usuario) return res.redirect('/login');
  const productos = await cargarProductos();
  res.render('privada', { title: 'Detalle de productos', productos, etiqueta });
});

module.exports = router;
