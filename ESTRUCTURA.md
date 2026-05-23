# Estructura del proyecto Kanban

Este proyecto es una aplicacion Kanban simple. Tiene un frontend hecho con React y un backend hecho con Express. Los datos se guardan en una base de datos PostgreSQL.

## Estructura general

```text
project/
├── backend/
├── frontend/
├── package.json
├── package-lock.json
├── README.md
└── ESTRUCTURA.md
```

## Frontend

El frontend esta en la carpeta:

```text
frontend/
```

Esta parte muestra la interfaz del Kanban en el navegador.

```text
frontend/
├── index.html
├── package.json
├── vite.config.js
└── src/
    ├── api.js
    ├── main.jsx
    └── styles.css
```

### Archivos importantes del frontend

`src/main.jsx`

Contiene la pantalla principal del Kanban. Aqui se crean, editan y borran columnas y tarjetas.

Variables principales:

- `columnas`: guarda las columnas que vienen del backend.
- `nombreColumna`: guarda el texto para crear una nueva columna.
- `tarjetaFormulario`: guarda los datos del formulario de tarjeta.
- `error`: guarda mensajes de error.
- `cargando`: indica si la informacion se esta cargando.

Funciones principales:

- `cargarTablero()`: obtiene las columnas y tarjetas desde el backend.
- `crearColumna()`: crea una columna nueva.
- `editarColumna()`: edita el nombre de una columna.
- `borrarColumna()`: borra una columna.
- `guardarTarjeta()`: crea o edita una tarjeta.
- `borrarTarjeta()`: borra una tarjeta.

`src/api.js`

Contiene las funciones que hacen peticiones al backend usando `fetch`.

Funciones principales:

- `obtenerColumnas()`
- `crearColumna()`
- `editarColumna()`
- `borrarColumna()`
- `crearTarjeta()`
- `editarTarjeta()`
- `borrarTarjeta()`

`src/styles.css`

Contiene los estilos basicos de la pagina.

## Backend

El backend esta en la carpeta:

```text
backend/
```

Esta parte recibe las peticiones del frontend y se comunica con PostgreSQL.

```text
backend/
├── package.json
├── schema.sql
├── .env.example
└── src/
    ├── db.js
    ├── migrate.js
    └── server.js
```

### Archivos importantes del backend

`src/server.js`

Contiene el servidor Express y las rutas de la API.

Rutas principales:

- `GET /api/columns`: obtiene todas las columnas con sus tarjetas.
- `POST /api/columns`: crea una columna.
- `PUT /api/columns/:id`: edita una columna.
- `DELETE /api/columns/:id`: borra una columna.
- `POST /api/cards`: crea una tarjeta.
- `PUT /api/cards/:id`: edita una tarjeta.
- `DELETE /api/cards/:id`: borra una tarjeta.

`src/db.js`

Contiene la conexion a PostgreSQL usando la libreria `pg`.

La funcion principal es:

```js
consultar(sql, valores)
```

Esta funcion ejecuta consultas SQL en la base de datos.

`src/migrate.js`

Sirve para ejecutar el archivo `schema.sql` y crear las tablas en PostgreSQL.

`schema.sql`

Contiene la estructura de la base de datos.

Tablas principales:

- `columns`: guarda las columnas del Kanban.
- `cards`: guarda las tarjetas.

## Base de datos

La base de datos usa PostgreSQL.

### Tabla columns

```text
columns
├── id
├── name
└── created_at
```

Esta tabla guarda el nombre de cada columna.

### Tabla cards

```text
cards
├── id
├── column_id
├── name
├── description
├── created_at
└── updated_at
```

Esta tabla guarda las tarjetas. El campo `column_id` conecta cada tarjeta con una columna.

## Flujo de funcionamiento

1. El usuario abre el frontend en el navegador.
2. React carga el tablero.
3. `api.js` hace una peticion al backend.
4. Express recibe la peticion.
5. El backend consulta PostgreSQL.
6. PostgreSQL devuelve los datos.
7. El backend envia los datos al frontend.
8. React muestra columnas y tarjetas en pantalla.

## Comandos principales

Instalar dependencias:

```powershell
npm.cmd install
```

Crear las tablas:

```powershell
npm.cmd run migrate --workspace backend
```

Iniciar el proyecto:

```powershell
npm.cmd start
```

Frontend:

```text
http://localhost:5173
```

Backend:

```text
http://localhost:3001
```
