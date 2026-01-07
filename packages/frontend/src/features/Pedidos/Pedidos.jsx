import PedidosDetalle from "../../components/Pedidos/PedidosDetalle";
import React, {useCallback, useEffect, useState} from "react";
import {getMisPedidos} from "../../services/Pedido.service";

const Pedidos = () => {

    const [pedidos, setPedidos] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const cargarPedidos = useCallback(async () => {
        try {
            setLoading(true);
            setError(null);

            const data = await getMisPedidos();
            setPedidos(data || []);

        } catch (err) {
            console.error("Error en el componente Pedidos:", err);
            setError(err.message || "Ocurrió un error desconocido");
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        cargarPedidos();

    }, [cargarPedidos]);

    if (loading) {
        return (
            <div className="min-h-screen flex justify-center items-center bg-gray-100 py-12">
                <div
                    className="w-12 h-12 rounded-full border-4 border-gray-200 border-t-yellow-600 animate-spin"
                    role="status"
                >
                    <span className="sr-only">Cargando...</span>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="min-h-screen flex justify-center items-center bg-gray-100 flex-col py-12">
                <p className="text-xl text-red-500 font-bold">Error al cargar pedidos</p>
                <p className="text-sm text-gray-500 mt-2">Intenta de nuevo más tarde.</p>
            </div>
        );
    }

    if (pedidos.length === 0) {
        return (
            <div className="min-h-screen flex justify-center items-center bg-gray-100">
                <div className="max-w-7xl mx-auto p-6 ">
                    <h1 className="text-3xl font-semibold mb-6 text-center text-yellow-700">Mis Pedidos</h1>
                    <div className="bg-white shadow-md rounded-lg p-6 text-center text-gray-500">
                        <p>Aún no tienes pedidos.</p>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen flex justify-center bg-gray-100">
            <div className="lg:w-[1200px] md:w-[600px] sm:w-[300px] mx-auto p-6 ">
                <h1 className="text-3xl text-yellow-600 font-bold mt-8">Mis Pedidos</h1>

                <div className="space-y-3 w-full mt-4">
                    {pedidos.map((pedido) => (
                        <PedidosDetalle
                            key={pedido.id}
                            pedido={pedido}
                            onPedidoActualizado={cargarPedidos}
                        />
                    ))}
                </div>
            </div>
        </div>
    );
};

export default Pedidos;