# Ejercicio 6 – Chat con Socket.IO

Parte del login de Express (`12-express`) y le añade un chat:

- Solo accesible con la sesión iniciada (se comparte la sesión de Express con Socket.IO).
- Cada mensaje muestra el nombre del usuario.
- Histórico de los últimos 50 mensajes por conversación (en memoria: se pierde al reiniciar).
- Extra: chats privados eligiendo el destinatario.
- Extra: el chat está en todas las páginas.

```
npm install
npm start
```

Abrir http://localhost:3000 en dos navegadores (o una ventana privada) con usuarios distintos: `admin`, `ana` o `luis`, contraseña `1234`.

La lista de productos de las páginas viene del ejercicio 11; el chat funciona sin él.
