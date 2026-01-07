import React, { useState } from "react";
import { ChevronDown, Edit, XCircle } from "lucide-react";
import { useUsuario } from "../../context/UsuarioContext";
import ItemPedidoDetalle from "./ItemPedidoDetalle";
import { cancelarPedido, cambiarEstadoPedido} from "../../services/Pedido.service";
import Swal from "sweetalert2";

const PedidosDetalle = ({ pedido, onPedidoActualizado },) => {
  const { usuario } = useUsuario();
  
  const [Expandido, setExpandido] = useState(false);
  const [modalEstado, setModalEstado] = useState(false);
  const [estadoSeleccionado, setEstadoSeleccionado] = useState(pedido.estado);
  
  const esVendedor = usuario?.tipo === 'VENDEDOR';
  const esComprador = usuario?.tipo === 'COMPRADOR';
  const estaCancelado = pedido.estado === 'CANCELADO';
  const estaEnviado = pedido.estado === 'ENVIADO';
  const estaEntregado = pedido.estado === 'ENTREGADO';

  const estadosDisponibles = [
    'PENDIENTE', 'EN_PREPARACION', 'ENVIADO', 'ENTREGADO', 'CANCELADO'
  ];

  const handleGuardarEstado = async () => {
    const estadoFinal = esComprador ? 'CANCELADO' : estadoSeleccionado;

    try {
        if (estadoFinal === 'CANCELADO') {
            await cancelarPedido(pedido.id);
            
            await Swal.fire({
                title: "Pedido cancelado",
                text: "El pedido ha sido cancelado correctamente.",
                icon: "success",
                confirmButtonText: "Aceptar",
                confirmButtonColor: '#EAB308'
            });
        } else {
            await cambiarEstadoPedido(pedido.id, estadoFinal);
            
            await Swal.fire({
                title: "Estado actualizado",
                text: `El pedido ahora está en estado: ${estadoFinal}`,
                icon: "success",
                confirmButtonText: "Aceptar",
                confirmButtonColor: '#EAB308'
            });
        }

        setModalEstado(false);

        if (onPedidoActualizado) {
            await onPedidoActualizado();
        }

    } catch (err) {
        console.error('Error:', err);
        
        let mensajeError = "No se pudo actualizar el pedido";
        
        if (err.response) {
            const statusCode = err.response.status;
            
            if (statusCode === 400) {
                const zodErrors = err.response.data?.errors;
                if (zodErrors && zodErrors.length > 0) {
                    mensajeError = zodErrors[0].message || "Datos inválidos";
                } else {
                    mensajeError = "Estado inválido";
                }
            } else if (statusCode === 403) {
                mensajeError = "No tienes permisos para modificar este pedido";
            } else if (statusCode === 404) {
                mensajeError = "Pedido no encontrado";
            } else if (statusCode === 500) {
                mensajeError = "Error del servidor. Intenta más tarde.";
            } else {
                mensajeError = err.response.data?.message || "Error desconocido";
            }
        } else if (err.request) {
            mensajeError = "No se pudo conectar con el servidor";
        } else {
            mensajeError = err.message || "Error inesperado";
        }

        await Swal.fire({
            title: "Error al actualizar",
            text: mensajeError,
            icon: "error",
            confirmButtonText: "Entendido",
            confirmButtonColor: '#EF4444'
        });
    }
};

  return (
      <>
        <div className={`flex items-center justify-between p-4 border rounded-lg ${
          estaCancelado ? 'bg-gray-100 opacity-60' : 
          estaEntregado ? 'bg-green-50 border-green-200' : 
          estaEnviado ? 'bg-blue-50 border-blue-200' : 
          'bg-white'
        }`}>
          <div className={estaCancelado ? 'line-through' : ''}>
            <p className="font-semibold">Pedido #{pedido.id}</p>
            <p className="text-sm text-gray-600"> Estado: 
              <span className={`font-medium ${
                estaCancelado ? 'text-red-600' : 
                estaEntregado ? 'text-green-600' : 
                estaEnviado ? 'text-blue-600' : 
                'text-gray-800'
              }`}>
              {pedido.estado}</span>
            </p>
            <p className="text-sm text-gray-600">Total: ${pedido.total}</p>
          </div>

          <div className="flex items-center gap-2">
            
            {esVendedor && !estaCancelado && !estaEnviado && !estaEntregado && (
                <button
                    onClick={() => setModalEstado(true)}
                    className="p-4 rounded-full hover:bg-yellow-100 transition text-yellow-600"
                    title="Editar estado"
                >
                  <Edit className="w-5 h-5" />
                </button>
            )}
            
            {esComprador && !estaCancelado && !estaEnviado && !estaEntregado && (
                <button
                    onClick={() => setModalEstado(true)}
                    className="p-4 rounded-full hover:bg-red-100 transition text-red-600"
                    title="Cancelar pedido"
                >
                  <XCircle className="w-5 h-5" />
                </button>
            )}
            
            <button
                onClick={() => setExpandido(!Expandido)}
                className="p-4 rounded-full hover:bg-gray-100 transition"
                title="Ver detalles"
            >
              <ChevronDown
                  className={`w-5 h-5 text-gray-700 transition-transform ${Expandido ? 'rotate-180' : ''}`}
              />
            </button>
          </div>
        </div>

        {Expandido && (
            <div className={`border-l border-r border-b border-gray-200 rounded-b-lg p-6 -mt-2 ${
              estaCancelado || estaEnviado || estaEntregado ? 'bg-gray-50' : 'bg-white'
            }`}>

              <h2 className="text-xl font-semibold mb-2"> Detalle del pedido </h2>

              {(estaEnviado || estaEntregado || estaCancelado) && (
                <div className={`mb-4 p-3 rounded-lg ${
                  estaCancelado ? 'bg-red-100 border border-red-300' :
                  estaEntregado ? 'bg-green-100 border border-green-300' :
                  estaEnviado ? 'bg-blue-100 border border-blue-300' : ''
                }`}>
                  <p className={`text-sm font-medium ${
                    estaCancelado ? 'text-red-800' :
                    estaEntregado ? 'text-green-800' : 
                    estaEnviado ? 'text-blue-800' : ''
                  }`}>
                    {estaCancelado
                      ? 'Pedido cancelado - No se pueden realizar cambios' : 
                      estaEntregado ? 'Pedido entregado - No se pueden realizar más cambios' : 
                      estaEnviado ? 'Pedido en camino - No se pueden realizar cambios' : ''}
                  </p>
                </div>
              )}

              <div className="flex gap-3 items-center border-b pb-2 text-sm font-semibold text-gray-500 uppercase">
                <div className="w-16"></div>
                <div className="flex-1 grid grid-cols-3 gap-3 items-center">
                  <div className="col-span-1">Producto</div>
                  <div className="col-span-1 text-center">Cantidad</div>
                  <div className="col-span-1 text-right">Subtotal</div>
                </div>
              </div>

              <div className={`space-y-4 mt-4 ${estaCancelado || estaEnviado || estaEntregado ? 'opacity-60' : ''}`}>

                {pedido.itemsPedidos.map((item, i) => (
                    <ItemPedidoDetalle key={item.producto || i} item={item} />
                ))}

              </div>
              <div className="mt-4 border-t pt-3 text-right">
                <p className={`text-lg font-bold ${estaCancelado ? 'line-through text-gray-500' : ''}`}>
                  Total: ${pedido.total}
                </p>
              </div>
            </div>
        )}



        {modalEstado && (esVendedor || esComprador) && !estaCancelado && !estaEnviado && !estaEntregado && (
            <div className="fixed inset-0 flex items-center justify-center bg-black/50 z-50">
              <div className="bg-white rounded-xl shadow-lg w-full max-w-md p-6 relative">
                <button 
                  onClick={() => setModalEstado(false)} 
                  className="absolute top-3 right-3 text-gray-400 hover:text-gray-600 transition"
                >
                  ✖
                </button>

                {esVendedor && (
                    <>
                      <h2 className="text-xl font-semibold mb-4">
                        Cambiar estado del pedido #{pedido.id}
                      </h2>
                      <div className="space-y-3">
                        <p className="text-sm text-gray-600">Estado actual: {pedido.estado}</p>
                        <div>
                          <label className="block text-sm font-medium mb-2">Nuevo estado:</label>
                          <select
                              value={estadoSeleccionado}
                              onChange={(e) => setEstadoSeleccionado(e.target.value)}
                              className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-yellow-500"
                          >
                            {estadosDisponibles.map((estado) => (
                                <option key={estado} value={estado}>
                                  {estado}
                                </option>
                            ))}
                          </select>
                        </div>
                      </div>
                    </>
                )}

                {esComprador && (
                    <>
                      <h2 className="text-xl font-semibold mb-4 text-red-700">
                        Cancelar Pedido #{pedido.id}
                      </h2>
                      <p className="text-gray-600">
                        ¿Estás seguro de que deseas cancelar este pedido? Esta acción no se puede deshacer.
                      </p>
                    </>
                )}

                <div className="flex gap-3 mt-6">
                  <button
                      onClick={() => setModalEstado(false)}
                      className="flex-1 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition"
                  >
                    {esVendedor ? 'Cancelar' : 'No, volver'}
                  </button>
                  <button
                      onClick={handleGuardarEstado}
                      className={`flex-1 px-4 py-2 rounded-lg transition ${
                          esComprador
                              ? 'bg-red-500 hover:bg-red-600 text-white border border-red-700'
                              : 'bg-yellow-400 hover:bg-yellow-500 text-gray-900 border border-yellow-600'
                      }`}
                  >
                    {esVendedor ? 'Guardar' : 'Sí, cancelar pedido'}
                  </button>
                </div>
              </div>
            </div>
        )}
      </>
  );
};

export default PedidosDetalle;