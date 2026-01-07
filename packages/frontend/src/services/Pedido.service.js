import apiClient from './apiClient';

export const getMisPedidos = async () => {
    const token = localStorage.getItem('token');

    if (!token) {
        throw new Error('No autorizado. Por favor, inicia sesión.');
    }

    const config = {
        headers: {
            'Authorization': `Bearer ${token}`
        }
    };

    try {
        const respuesta = await apiClient.get('/pedidos/mis-pedidos', config);

        return respuesta.data;
    } catch (error) {
        console.error("Error al obtener mis pedidos:", error.response?.data || error.message);
        throw error.response?.data || new Error("Error al buscar pedidos");
    }
};

export const cambiarEstadoPedido = async (idPedido, nuevoEstado) => {
    const token = localStorage.getItem('token');

    if (!token) {
        throw new Error('No autorizado. Por favor, inicia sesión.');
    }

    const config = {
        headers: {
            'Authorization': `Bearer ${token}`
        }
    };

    try {
         const respuesta = await apiClient.patch(`/pedidos/${idPedido}/estado`, { nuevoEstado }, config);
        // const notificacionEstado = await apiClient.post(`/notificaciones`, notificacionEstado, config)
        return respuesta.data;
    } catch (error) {
        console.error("Error al cambiar estado del pedido:", error.response?.data || error.message);
        throw error.response?.data || new Error("Error al cambiar estado del pedido");
    }
}

export const cancelarPedido = async (idPedido) => {
    const token = localStorage.getItem('token');

    if (!token) {
        throw new Error('No autorizado. Por favor, inicia sesión.');
    }

    const config = {
        headers: {
            'Authorization': `Bearer ${token}`
        }
    };

    try {
        const respuesta = await apiClient.patch(`/pedidos/${idPedido}/cancelamiento`, config);

        return respuesta.data;
    } catch (error) {
        console.error("Error al cancelar el pedido:", error.response?.data || error.message);
        throw error.response?.data || new Error("Error al cancelar el pedido");
    }
}

export async function crearPedido(pedidoData) {

    const token = localStorage.getItem('token');

    if (!token) {
        throw new Error('No autorizado. Por favor, inicia sesión.');
    }

    const config = {
        headers: {
            'Authorization': `Bearer ${token}`
        }
    };
 

    try {
        const respuesta = await apiClient.post(`/pedidos`, pedidoData, config);
        return respuesta.data;
    } catch (error) {
        console.error("Error al crear el pedido:", error);
        throw error;
    }
   
}