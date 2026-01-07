import axios from 'axios';
import api from './apiClient';
import {data} from "autoprefixer";


export async function getProductosFiltrados(limit = 20, page = 1, ordenarPor = 'precio', ordenamiento = 'asc', filtros = {}) {
    try {
        const params = {
            limit: limit,
            page: page,
            ordenarPor: ordenarPor,
            ordenamiento: ordenamiento,
            ...filtros
        };
        const response = await api.get('/productos', { params: params });

        return response.data;

    } catch (error) {
        console.error('Error al obtener productos filtrados:', error);
        throw error;
    }
}


export async function getProducto(id) {
    try {
        const response = await api.get(`/productos/${id}`);

        return response.data;
    } catch (error) {
        console.error(`Error al obtener producto con id ${id}:`, error);
        throw error;
    }
}

export async function crearProducto(titulo, descripcion, precio, vendedor) {
    try {
        const params = {
            titulo: titulo,
            descripcion: descripcion,
            precio: precio,
            vendedor: vendedor
        }

        const response = await api.post('/productos', { params: params }) ;
    } catch (error) {
        console.error(`Error al crear producto ${titulo}:`, error);
        throw error;
    }
}

export async function borrarProducto(id) {
    try {
        const response = await api.delete(`/productos/${id}`);
        return response.data;
    } catch (error) {
        console.error(`Error al borrar producto con id ${id}:`, error);
        throw error;
    }
}

export async function actualizarProducto(id, datosActualizados) {
    try {
        const response = await api.patch(`/productos/${id}`, datosActualizados);

        return response.data;

    } catch (error) {
        console.error(`Error al actualizar el producto ${id}:`, error);
        throw error;
    }
}
export async function checkoutCarrito(productos) {
    try {
        const response = await api.patch(`/productos/checkout`, { productos });
        return response.data;
    } catch (error) {
        console.error("Error al finalizar compra:", error);
        throw error;
    }
}


