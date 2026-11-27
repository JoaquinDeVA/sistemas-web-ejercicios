# Ejercicio 2 – JSON

`cartelera.json` condensa la página de cine en un único mensaje, sin repetir el título de la película en cada sesión.

## JSON del ejercicio de buen formado

No está bien formado: faltan comillas en `edad` y `mayorDeEdad`, `Madrid` no es una cadena, hay un valor suelto (`null`) sin clave dentro del objeto `direccion`, y sobra la coma final tras `direccion`. Además falta la coma tras `]` de `telefonos`.

## API

```
node index.js
GET /peliculas
GET /peliculas?sala=17
GET /peliculas/Resident%20Evil
```
