import cors from 'cors';
import dotenv from 'dotenv';
import express from 'express';
import { consultar, pool } from './db.js';

dotenv.config();

const app = express();
const puerto = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

function validarTexto(valor, campo) {
  if (typeof valor !== 'string' || valor.trim() === '') {
    const error = new Error(`${campo} es obligatorio`);
    error.status = 400;
    throw error;
  }

  return valor.trim();
}

async function existeColumna(idColumna) {
  const resultado = await consultar('SELECT id FROM columns WHERE id = $1', [
    idColumna
  ]);
  return resultado.rowCount > 0;
}

app.get('/api/health', (_req, res) => {
  res.json({ ok: true });
});

app.get('/api/columns', async (_req, res, next) => {
  try {
    const columnasResultado = await consultar(
      'SELECT id, name, created_at FROM columns ORDER BY id ASC'
    );
    const tarjetasResultado = await consultar(
      `SELECT id, column_id, name, description, created_at, updated_at
       FROM cards
       ORDER BY id ASC`
    );

    const columnas = columnasResultado.rows.map((columna) => ({
      ...columna,
      cards: tarjetasResultado.rows.filter(
        (tarjeta) => tarjeta.column_id === columna.id
      )
    }));

    res.json(columnas);
  } catch (error) {
    next(error);
  }
});

app.post('/api/columns', async (req, res, next) => {
  try {
    const nombre = validarTexto(req.body.name, 'Nombre');
    const resultado = await consultar(
      'INSERT INTO columns (name) VALUES ($1) RETURNING id, name, created_at',
      [nombre]
    );

    res.status(201).json({ ...resultado.rows[0], cards: [] });
  } catch (error) {
    next(error);
  }
});

app.put('/api/columns/:id', async (req, res, next) => {
  try {
    const nombre = validarTexto(req.body.name, 'Nombre');
    const resultado = await consultar(
      'UPDATE columns SET name = $1 WHERE id = $2 RETURNING id, name, created_at',
      [nombre, req.params.id]
    );

    if (resultado.rowCount === 0) {
      return res.status(404).json({ message: 'Columna no encontrada' });
    }

    res.json(resultado.rows[0]);
  } catch (error) {
    next(error);
  }
});

app.delete('/api/columns/:id', async (req, res, next) => {
  try {
    const resultado = await consultar(
      'DELETE FROM columns WHERE id = $1 RETURNING id',
      [req.params.id]
    );

    if (resultado.rowCount === 0) {
      return res.status(404).json({ message: 'Columna no encontrada' });
    }

    res.status(204).send();
  } catch (error) {
    next(error);
  }
});

app.post('/api/cards', async (req, res, next) => {
  try {
    const idColumna = Number(req.body.columnId);
    const nombre = validarTexto(req.body.name, 'Nombre');
    const descripcion =
      typeof req.body.description === 'string' ? req.body.description.trim() : '';

    if (!Number.isInteger(idColumna) || !(await existeColumna(idColumna))) {
      return res.status(400).json({ message: 'Columna invalida' });
    }

    const resultado = await consultar(
      `INSERT INTO cards (column_id, name, description)
       VALUES ($1, $2, $3)
       RETURNING id, column_id, name, description, created_at, updated_at`,
      [idColumna, nombre, descripcion]
    );

    res.status(201).json(resultado.rows[0]);
  } catch (error) {
    next(error);
  }
});

app.put('/api/cards/:id', async (req, res, next) => {
  try {
    const idColumna = Number(req.body.columnId);
    const nombre = validarTexto(req.body.name, 'Nombre');
    const descripcion =
      typeof req.body.description === 'string' ? req.body.description.trim() : '';

    if (!Number.isInteger(idColumna) || !(await existeColumna(idColumna))) {
      return res.status(400).json({ message: 'Columna invalida' });
    }

    const resultado = await consultar(
      `UPDATE cards
       SET column_id = $1, name = $2, description = $3, updated_at = NOW()
       WHERE id = $4
       RETURNING id, column_id, name, description, created_at, updated_at`,
      [idColumna, nombre, descripcion, req.params.id]
    );

    if (resultado.rowCount === 0) {
      return res.status(404).json({ message: 'Tarjeta no encontrada' });
    }

    res.json(resultado.rows[0]);
  } catch (error) {
    next(error);
  }
});

app.delete('/api/cards/:id', async (req, res, next) => {
  try {
    const resultado = await consultar(
      'DELETE FROM cards WHERE id = $1 RETURNING id',
      [req.params.id]
    );

    if (resultado.rowCount === 0) {
      return res.status(404).json({ message: 'Tarjeta no encontrada' });
    }

    res.status(204).send();
  } catch (error) {
    next(error);
  }
});

app.use((error, _req, res, _next) => {
  const estado = error.status || 500;
  res.status(estado).json({ message: error.message || 'Error interno' });
});

const servidor = app.listen(puerto, () => {
  console.log(`Servidor iniciado en http://localhost:${puerto}`);
});

process.on('SIGINT', async () => {
  servidor.close();
  await pool.end();
  process.exit(0);
});
