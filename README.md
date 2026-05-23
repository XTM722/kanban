# Kanban con React, Express y PostgreSQL

Proyecto funcional de kanban con:

- CRUD de columnas por nombre.
- CRUD de tarjetas con nombre y descripcion.
- Movimiento de tarjetas entre columnas.
- Persistencia en PostgreSQL.

## Requisitos

- Node.js 20 o superior.
- PostgreSQL.

## Configuracion

1. Crear una base de datos PostgreSQL:

```sql
CREATE DATABASE kanban_db;
```

2. Copiar el archivo de entorno del backend:

```powershell
Copy-Item backend\.env.example backend\.env
```

3. Editar `backend\.env` con tus datos de PostgreSQL.

4. Instalar dependencias:

```powershell
npm.cmd install
```

5. Crear las tablas:

```powershell
npm.cmd run migrate --workspace backend
```

6. Ejecutar frontend y backend:

```powershell
npm.cmd run dev
```

URLs por defecto:

- Frontend: http://localhost:5173
- Backend: http://localhost:3001

Tambien puedes iniciar todo con:

```powershell
npm.cmd start
```

## Scripts utiles

```powershell
npm.cmd run dev
npm.cmd start
npm.cmd run migrate --workspace backend
npm.cmd run start --workspace backend
```
