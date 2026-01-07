import apiClient from './apiClient';

async function obtenerNotificaciones(usuarioId, filtro = "todas") {
    try {
        const response = await apiClient.get(`/notificaciones/${usuarioId}`, {
            params: { filtro }
        });
        return response.data;
    } catch (error) {
        console.error("Error al obtener notificaciones.", error);
        throw error;
    }
}

async function marcarNotificacionComoLeida(usuarioId, notificacionId) {
    try {
        const body = {
            leida: true
        };
        const response = await apiClient.patch(
            `/notificaciones/${usuarioId}/${notificacionId}/cambiar-estado`, 
            body
        );
        return response.data;
    } catch (error) {
        console.error("Error marcando notificación como leída.", error);
        throw error;
    }
}
async function marcarNotificacionComoNoLeida(usuarioId, notificacionId) {
    try {
        const body = {
            leida: false
        };
        const response = await apiClient.patch(
            `/notificaciones/${usuarioId}/${notificacionId}/cambiar-estado`,
            body
        );
        return response.data;
    } catch (error) {
        console.error("Error marcando notificación como no leída.", error);
        throw error;
    }
}

/*
async function marcarNotificacionComoNoLeida(usuarioId, notificacionId) {
    try {
        const body = {
            mensaje: "No leído nuevamente"
        };

        const response = await apiClient.patch(
            `/notificaciones/${usuarioId}/${notificacionId}`,
            body
        );

        return response.data;
    } catch (error) {
        console.error("Error marcando notificación como no leída.", error);
        throw error;
    }
}*/

async function marcarTodasComoLeidas(usuarioId) {
    try {
        console.log(usuarioId);
        const response = await apiClient.patch(
            `/notificaciones/${usuarioId}/marcar-todas-leidas`
        );
        return response.data;
    } catch (error) {
        console.error("Error al marcar todas como leídas.", error);
        throw error;
    }
}
async function borrarNotificacion(usuarioId, notificacionId) {
    try {
        const response = await apiClient.delete(
            `/notificaciones/${usuarioId}/${notificacionId}`
        );
        return response.data;
    } catch (error) {
        console.error("Error eliminando notificación.", error);
        throw error;
    }
}

async function crearNotificacion(data) {
    try {
        const response = await apiClient.post('/notificaciones', data);
        return response.data;
    } catch (error) {
        console.error("Error creando notificación.", error);
        throw error;
    }
}

export default {
    obtenerNotificaciones,
    marcarNotificacionComoLeida,
    marcarNotificacionComoNoLeida,
    marcarTodasComoLeidas,
    borrarNotificacion,
    crearNotificacion
};

//.
