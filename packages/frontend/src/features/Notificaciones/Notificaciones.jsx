import React, { useState, useEffect } from "react";
import notificacionService from "../../services/Notificacion.service";
import { useUsuario } from "../../context/UsuarioContext.js";

const NotificacionItem = ({ notificacion, marcarComoLeida, marcarComoNoLeida }) => {
  
  
  return (
    <div
      className={`p-4 mb-4 border rounded-lg shadow-sm transition 
        ${notificacion.leida ? "bg-gray-100 border-gray-200" : "bg-white border-blue-300"}
      `}
    >
      <div className="flex justify-between items-start">
        <div>
          <p className={`text-gray-800 ${!notificacion.leida ? "font-semibold" : ""}`}>
            {notificacion.mensaje}
          </p>
          <span className="text-xs text-gray-500">{notificacion.fecha}</span>
        </div>

        {notificacion.leida ? (
          <button
            onClick={() => marcarComoNoLeida(notificacion.id)}
            className="text-sm text-blue-500 hover:underline ml-4"
          >
            Marcar como no leída
          </button>
        ) : (
          <button
            onClick={() => marcarComoLeida(notificacion.id)}
            className="text-sm text-blue-500 hover:underline ml-4"
          >
            Marcar como leída
          </button>
        )}
      </div>
    </div>
  );
};

const NotificacionList = ({ notificaciones, marcarComoLeida, marcarComoNoLeida }) => {
  if (notificaciones.length === 0) {
    return <p className="text-gray-500">No hay notificaciones.</p>;
  }

  return (
    <div>
      {notificaciones.map((n) => (
        <NotificacionItem
          key={n._id}
          notificacion={n}
          marcarComoLeida={marcarComoLeida}
          marcarComoNoLeida={marcarComoNoLeida}
        />
      ))}
    </div>
  );
};

const NotificacionFilter = ({ filter, setFilter }) => {
  return (
    <div className="mb-4 flex gap-2">
      <button
        className={`px-4 py-2 rounded ${
          filter === "noLeidas"
            ? "bg-blue-500 text-white"
            : "bg-gray-200 text-gray-800"
        }`}
        onClick={() => setFilter("noLeidas")}
      >
        No Leídas
      </button>
      <button
        className={`px-4 py-2 rounded ${
          filter === "todas"
            ? "bg-blue-500 text-white"
            : "bg-gray-200 text-gray-800"
        }`}
        onClick={() => setFilter("todas")}
      >
        Todas
      </button>
    </div>
  );
};

const NotificacionesContainer = () => {
  const { usuario } = useUsuario();
  const [filter, setFilter] = useState("noLeidas");
  const [notificaciones, setNotificaciones] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);


  useEffect(() => {
    if (!usuario) return;
    
    const usuarioId = usuario._id || usuario.id;
    if (!usuarioId) {
      setError("El usuario no tiene ID válido");
      return;
    }
    
    cargarNotificaciones();
  }, [usuario, filter]); 

  const cargarNotificaciones = async () => {
    const usuarioId = usuario?._id || usuario?.id;
    
    if (!usuarioId) {
      setError("Usuario sin ID válido");
      return;
    }
    
    try {
      setLoading(true);
      setError(null);
      
      const data = await notificacionService.obtenerNotificaciones(
        usuarioId,
        filter
      );
      
      setNotificaciones(data);
    } catch (error) {
      setError(error.message || "Error al cargar notificaciones");
      setNotificaciones([]);
    } finally {
      setLoading(false);
    }
  };

  const marcarComoLeida = async (id) => {
    const usuarioId = usuario?._id || usuario?.id;
    
    try {
      await notificacionService.marcarNotificacionComoLeida(usuarioId, id);
      await cargarNotificaciones();
    } catch (error) {
      setError("Error al marcar como leída");
    }
  };

  const marcarComoNoLeida = async (id) => {
    const usuarioId = usuario?._id || usuario?.id;
    
    try {
      await notificacionService.marcarNotificacionComoNoLeida(usuarioId, id);
      await cargarNotificaciones();
    } catch (error) {
      setError("Error al marcar como no leída");
    }
  };

  const marcarTodasComoLeidas = async () => {
    const usuarioId = usuario?._id || usuario?.id;
    
    try {
      await notificacionService.marcarTodasComoLeidas(usuarioId);
      await cargarNotificaciones();
    } catch (err) {
      setError("Error al marcar todas como leídas");
    }
  };

  const contadorTexto = `${notificaciones.length} notificación${notificaciones.length !== 1 ? 'es' : ''}`;

  if (!usuario) {
    return (
      <div className="max-w-2xl mx-auto p-6">
        <div className="bg-yellow-100 border border-yellow-400 text-yellow-700 px-4 py-3 rounded">
          <p className="font-bold">No hay usuario</p>
          <p className="text-sm">Debes iniciar sesión para ver las notificaciones.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w mx-auto p-6 min-h-screen bg-gray-100">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-2xl font-semibold">Notificaciones</h2>
        <button
          onClick={marcarTodasComoLeidas}
          className="text-sm text-blue-500 hover:underline disabled:opacity-50"
          disabled={loading || notificaciones.length === 0}
        >
          Marcar todas como leídas
        </button>
      </div>

      <p className="text-gray-500 text-sm mb-2">{contadorTexto}</p>

      <NotificacionFilter filter={filter} setFilter={setFilter} />

      {loading ? (
        <div className="text-center py-8">
          <div className="inline-block w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
          <p className="text-gray-500 mt-2">Cargando notificaciones...</p>
        </div>
      ) : error ? (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
          <p className="font-bold">Error</p>
          <p className="text-sm">{error}</p>
          <button 
            onClick={cargarNotificaciones}
            className="mt-2 text-sm underline"
          >
            Intentar de nuevo
          </button>
        </div>
      ) : (
        <NotificacionList
          notificaciones={notificaciones}
          marcarComoLeida={marcarComoLeida}
          marcarComoNoLeida={marcarComoNoLeida}
        />
      )}
    </div>
  );
};

export default NotificacionesContainer;

export function Notificaciones() {
  return (
    <div>
      <NotificacionesContainer />
    </div>
  );
}