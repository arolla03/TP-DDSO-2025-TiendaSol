import React, { useState, useEffect } from 'react';
// 1. Importa Link para la navegación
import { Link } from 'react-router-dom';
import { getProducto } from '../../services/Producto.service';
import {obtenerUrlImagen} from "../Imagenes/Imagenes";

const ItemSpinner = () => (
    <div className="w-16 h-16 bg-gray-200 rounded-md animate-pulse"></div>
);

const ItemProductoDetalle = ({ item }) => {
    const [producto, setProducto] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchProductoDetalle = async () => {
            if (!item.producto) return;

            setLoading(true);
            setError(null);
            try {

                const data = await getProducto(item.producto);
                setProducto(data);
            } catch (err) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        };

        fetchProductoDetalle();
    }, [item.producto]);

    if (loading) {
        return (
            <div className="flex gap-4 items-center border-b pb-3">
                <ItemSpinner />
                <div className="flex-1">
                    <div className="h-4 bg-gray-200 rounded w-3/4 animate-pulse"></div>
                    <div className="h-4 bg-gray-200 rounded w-1/4 mt-2 animate-pulse"></div>
                </div>
            </div>
        );
    }

    if (error || !producto) {
        return (
            <div className="flex gap-4 items-center border-b pb-3 text-red-500">
                <p>Error al cargar el producto (ID: {item.producto})</p>
            </div>
        );
    }

    return (
        <div className="flex gap-4 items-center border-b pb-3">

            <Link to={`/productos/${producto._id}`}>
                <img
                    src={obtenerUrlImagen(producto.fotos[0])}
                    alt={producto.titulo}
                    className="w-16 h-16 object-cover rounded-md shadow-sm hover:scale-105 transition-transform"
                />
            </Link>

            <div className="flex-1 grid grid-cols-3 gap-3 items-center">

                <p className="font-medium text-gray-900 col-span-1">{producto.titulo}</p>

                <p className="text-gray-600 text-sm col-span-1 text-center">{item.cantidad}</p>

                <p className="text-gray-800 font-semibold col-span-1 text-right">
                    ${(item.cantidad * item.precioUnitario).toFixed(2)}
                </p>

            </div>
        </div>
    );
};

export default ItemProductoDetalle;