const URL_API = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';

async function peticion(ruta, opciones = {}) {
  const respuesta = await fetch(`${URL_API}${ruta}`, {
    headers: {
      'Content-Type': 'application/json',
      ...opciones.headers
    },
    ...opciones
  });

  if (!respuesta.ok) {
    let mensaje = 'Error de servidor';
    try {
      const datos = await respuesta.json();
      mensaje = datos.message || mensaje;
    } catch {
      mensaje = 'Error de servidor';
    }
    throw new Error(mensaje);
  }

  if (respuesta.status === 204) {
    return null;
  }

  return respuesta.json();
}

export const api = {
  obtenerColumnas: () => peticion('/columns'),
  crearColumna: (nombre) =>
    peticion('/columns', {
      method: 'POST',
      body: JSON.stringify({ name: nombre })
    }),
  editarColumna: (id, nombre) =>
    peticion(`/columns/${id}`, {
      method: 'PUT',
      body: JSON.stringify({ name: nombre })
    }),
  borrarColumna: (id) =>
    peticion(`/columns/${id}`, {
      method: 'DELETE'
    }),
  crearTarjeta: (tarjeta) =>
    peticion('/cards', {
      method: 'POST',
      body: JSON.stringify({
        columnId: tarjeta.idColumna,
        name: tarjeta.nombre,
        description: tarjeta.descripcion
      })
    }),
  editarTarjeta: (id, tarjeta) =>
    peticion(`/cards/${id}`, {
      method: 'PUT',
      body: JSON.stringify({
        columnId: tarjeta.idColumna,
        name: tarjeta.nombre,
        description: tarjeta.descripcion
      })
    }),
  borrarTarjeta: (id) =>
    peticion(`/cards/${id}`, {
      method: 'DELETE'
    })
};
