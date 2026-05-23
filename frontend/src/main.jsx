import React, { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { api } from './api.js';
import './styles.css';

const tarjetaVacia = {
  idColumna: '',
  nombre: '',
  descripcion: ''
};

function App() {
  const [columnas, setColumnas] = useState([]);
  const [nombreColumna, setNombreColumna] = useState('');
  const [idColumnaEditando, setIdColumnaEditando] = useState(null);
  const [nombreColumnaEditando, setNombreColumnaEditando] = useState('');
  const [tarjetaFormulario, setTarjetaFormulario] = useState(tarjetaVacia);
  const [idTarjetaEditando, setIdTarjetaEditando] = useState(null);
  const [error, setError] = useState('');
  const [cargando, setCargando] = useState(true);

  async function cargarTablero() {
    setCargando(true);
    setError('');

    try {
      const datos = await api.obtenerColumnas();
      setColumnas(datos);

      if (datos.length > 0 && !tarjetaFormulario.idColumna) {
        setTarjetaFormulario((actual) => ({
          ...actual,
          idColumna: String(datos[0].id)
        }));
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setCargando(false);
    }
  }

  useEffect(() => {
    cargarTablero();
  }, []);

  async function crearColumna(evento) {
    evento.preventDefault();
    setError('');

    try {
      await api.crearColumna(nombreColumna);
      setNombreColumna('');
      await cargarTablero();
    } catch (err) {
      setError(err.message);
    }
  }

  async function editarColumna(evento) {
    evento.preventDefault();
    setError('');

    try {
      await api.editarColumna(idColumnaEditando, nombreColumnaEditando);
      setIdColumnaEditando(null);
      setNombreColumnaEditando('');
      await cargarTablero();
    } catch (err) {
      setError(err.message);
    }
  }

  async function borrarColumna(id) {
    const confirmar = window.confirm(
      'Eliminar esta columna tambien borrara sus tarjetas. Continuar?'
    );
    if (!confirmar) return;

    setError('');
    try {
      await api.borrarColumna(id);
      await cargarTablero();
    } catch (err) {
      setError(err.message);
    }
  }

  async function guardarTarjeta(evento) {
    evento.preventDefault();
    setError('');

    const tarjeta = {
      idColumna: Number(tarjetaFormulario.idColumna),
      nombre: tarjetaFormulario.nombre,
      descripcion: tarjetaFormulario.descripcion
    };

    try {
      if (idTarjetaEditando) {
        await api.editarTarjeta(idTarjetaEditando, tarjeta);
      } else {
        await api.crearTarjeta(tarjeta);
      }

      setIdTarjetaEditando(null);
      setTarjetaFormulario({
        ...tarjetaVacia,
        idColumna: columnas[0] ? String(columnas[0].id) : ''
      });
      await cargarTablero();
    } catch (err) {
      setError(err.message);
    }
  }

  async function borrarTarjeta(id) {
    const confirmar = window.confirm('Eliminar esta tarjeta?');
    if (!confirmar) return;

    setError('');
    try {
      await api.borrarTarjeta(id);
      await cargarTablero();
    } catch (err) {
      setError(err.message);
    }
  }

  function comenzarEditarColumna(columna) {
    setIdColumnaEditando(columna.id);
    setNombreColumnaEditando(columna.name);
  }

  function comenzarEditarTarjeta(tarjeta) {
    setIdTarjetaEditando(tarjeta.id);
    setTarjetaFormulario({
      idColumna: String(tarjeta.column_id),
      nombre: tarjeta.name,
      descripcion: tarjeta.description
    });
  }

  function cancelarEdicionTarjeta() {
    setIdTarjetaEditando(null);
    setTarjetaFormulario({
      ...tarjetaVacia,
      idColumna: columnas[0] ? String(columnas[0].id) : ''
    });
  }

  return (
    <main className="app">
      <header className="topbar">
        <h1>Kanban</h1>
        <button type="button" onClick={cargarTablero}>Recargar</button>
      </header>

      {error && <p className="error">{error}</p>}

      <section className="forms">
        <form onSubmit={crearColumna} className="panel">
          <h2>Nueva columna</h2>
          <label>
            Nombre
            <input
              value={nombreColumna}
              onChange={(evento) => setNombreColumna(evento.target.value)}
              placeholder="Ej: Pendiente"
            />
          </label>
          <button type="submit">Crear columna</button>
        </form>

        <form onSubmit={guardarTarjeta} className="panel">
          <h2>{idTarjetaEditando ? 'Editar tarjeta' : 'Nueva tarjeta'}</h2>
          <label>
            Columna
            <select
              value={tarjetaFormulario.idColumna}
              onChange={(evento) =>
                setTarjetaFormulario({
                  ...tarjetaFormulario,
                  idColumna: evento.target.value
                })
              }
              disabled={columnas.length === 0}
            >
              {columnas.map((columna) => (
                <option key={columna.id} value={columna.id}>
                  {columna.name}
                </option>
              ))}
            </select>
          </label>
          <label>
            Nombre
            <input
              value={tarjetaFormulario.nombre}
              onChange={(evento) =>
                setTarjetaFormulario({
                  ...tarjetaFormulario,
                  nombre: evento.target.value
                })
              }
              placeholder="Nombre de la tarjeta"
            />
          </label>
          <label>
            Descripcion
            <textarea
              value={tarjetaFormulario.descripcion}
              onChange={(evento) =>
                setTarjetaFormulario({
                  ...tarjetaFormulario,
                  descripcion: evento.target.value
                })
              }
              placeholder="Detalle"
              rows="3"
            />
          </label>
          <div className="actions">
            <button type="submit" disabled={columnas.length === 0}>
              {idTarjetaEditando ? 'Guardar tarjeta' : 'Crear tarjeta'}
            </button>
            {idTarjetaEditando && (
              <button type="button" onClick={cancelarEdicionTarjeta}>
                Cancelar
              </button>
            )}
          </div>
        </form>
      </section>

      {idColumnaEditando && (
        <form onSubmit={editarColumna} className="edit-column">
          <label>
            Editar columna
            <input
              value={nombreColumnaEditando}
              onChange={(evento) =>
                setNombreColumnaEditando(evento.target.value)
              }
            />
          </label>
          <button type="submit">Guardar</button>
          <button type="button" onClick={() => setIdColumnaEditando(null)}>
            Cancelar
          </button>
        </form>
      )}

      {cargando ? (
        <p>Cargando...</p>
      ) : (
        <section className="board">
          {columnas.map((columna) => (
            <article className="column" key={columna.id}>
              <div className="column-header">
                <h2>{columna.name}</h2>
                <div>
                  <button
                    type="button"
                    onClick={() => comenzarEditarColumna(columna)}
                  >
                    Editar
                  </button>
                  <button type="button" onClick={() => borrarColumna(columna.id)}>
                    Borrar
                  </button>
                </div>
              </div>

              <div className="cards">
                {columna.cards.length === 0 && (
                  <p className="empty">Sin tarjetas</p>
                )}
                {columna.cards.map((tarjeta) => (
                  <div className="card" key={tarjeta.id}>
                    <h3>{tarjeta.name}</h3>
                    <p>{tarjeta.description || 'Sin descripcion'}</p>
                    <div className="actions">
                      <button
                        type="button"
                        onClick={() => comenzarEditarTarjeta(tarjeta)}
                      >
                        Editar
                      </button>
                      <button
                        type="button"
                        onClick={() => borrarTarjeta(tarjeta.id)}
                      >
                        Borrar
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </article>
          ))}
          {columnas.length === 0 && (
            <p>Primero crea una columna para poder crear tarjetas.</p>
          )}
        </section>
      )}
    </main>
  );
}

createRoot(document.getElementById('root')).render(<App />);
