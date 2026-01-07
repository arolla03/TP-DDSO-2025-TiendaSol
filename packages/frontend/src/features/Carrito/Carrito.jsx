import React, { useEffect } from "react";
import { useCarrito } from "../../context/CarritoContext.jsx";
import { Link, useNavigate } from "react-router-dom";
import { obtenerUrlImagen } from "../../components/Imagenes/Imagenes.jsx";
import obtenerSimbolo from "../../components/SelectorSimbolosMoneda/SelectorSimbolosMoneda.jsx";
import { useUsuario } from "../../context/UsuarioContext.js";
import Swal from "sweetalert2";

const Carrito = () => {
  const { carrito, eliminarDelCarrito, vaciarCarrito, totalItems, actualizarCantidad } = useCarrito();
  const { usuario } = useUsuario();
  const navigate = useNavigate();

  const esVendedor = usuario?.tipo === 'VENDEDOR';

  const totalPrecio = carrito.reduce((acc, p) => acc + p.precio * p.qty, 0);

  useEffect(() => {
    if (esVendedor) {
        Swal.fire({
            title: 'Acceso denegado',
            text: 'Los vendedores no pueden realizar compras',
            icon: 'error',
            confirmButtonColor: '#EAB308'
        }).then(() => {
            navigate('/');
        });
    }
}, [usuario, navigate]);

  if (esVendedor) {
    return null;
  }

  const handleIncrementar = (producto) => {
    if (producto.qty < producto.stock) {
      actualizarCantidad(producto._id, producto.qty + 1);
    }
  };

  const handleDecrementar = (producto) => {
    if (producto.qty > 1) {
      actualizarCantidad(producto._id, producto.qty - 1);
    }
  };

  if (carrito.length === 0) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-gray-100 p-6">
        <h2 className="text-2xl font-bold mb-4">Tu carrito está vacío</h2>
        <Link
          to="/productos"
          className="px-6 py-3 bg-yellow-600 hover:bg-yellow-700 text-white font-bold rounded-lg transition"
        >
          Ir a productos
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100 p-6">
      <h1 className="text-3xl font-bold mb-6">Carrito de compras</h1>

      <div className="space-y-6">
        {carrito.map((producto) => {
          const imagenUrl = producto.fotos && producto.fotos.length > 0 
            ? obtenerUrlImagen(producto.fotos[0])
            : null;

          return (
            <div
              key={producto._id}
              className="bg-white rounded-lg shadow p-4 flex flex-col md:flex-row items-center"
            >
              {imagenUrl ? (
                <img
                  src={imagenUrl}
                  alt={producto.titulo}
                  className="w-32 h-32 object-cover rounded mb-4 md:mb-0 md:mr-6"
                  onError={(e) => {
                    e.target.src = 'https://via.placeholder.com/128?text=Sin+imagen';
                  }}
                />
              ) : (
                <div className="w-32 h-32 bg-gray-200 rounded mb-4 md:mb-0 md:mr-6 flex items-center justify-center">
                  <span className="text-gray-400 text-sm">Sin imagen</span>
                </div>
              )}

              <div className="flex-1">
                <h2 className="text-xl font-bold">{producto.titulo}</h2>
                {producto.categorias && producto.categorias.length > 0 && (
                  <p className="text-gray-500">
                    Categorías: {producto.categorias.map(cat => cat.nombre || cat).join(", ")}
                  </p>
                )}
                <p className="text-gray-600 mt-2">
                  Precio unitario: {obtenerSimbolo(producto.moneda)}{producto.precio}
                </p>
                <p className="text-gray-700 font-semibold mt-1">
                  Subtotal: {obtenerSimbolo(producto.moneda)}{producto.precio * producto.qty}
                </p>

                <div className="flex items-center gap-3 mt-3">
                  <button
                    onClick={() => handleDecrementar(producto)}
                    className="w-8 h-8 flex items-center justify-center bg-gray-200 hover:bg-gray-300 rounded-full font-bold transition"
                  >
                    −
                  </button>
                  <span className="text-lg font-semibold min-w-[40px] text-center">
                    {producto.qty}
                  </span>
                  <button
                    onClick={() => handleIncrementar(producto)}
                    disabled={producto.qty >= producto.stock}
                    className="w-8 h-8 flex items-center justify-center bg-yellow-600 hover:bg-yellow-700 text-white rounded-full font-bold transition disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    +
                  </button>
                </div>
              </div>

              <button
                onClick={() => eliminarDelCarrito(producto._id)}
                className="mt-4 md:mt-0 md:ml-4 px-4 py-2 bg-red-600 hover:bg-red-700 text-white font-bold rounded-lg transition"
              >
                Eliminar
              </button>
            </div>
          );
        })}
      </div>

      <div className="mt-6 flex flex-col md:flex-row justify-between items-center bg-white p-4 rounded-lg shadow">
        <p className="text-xl font-bold">Total ({totalItems} items): ${totalPrecio}</p>

        <div className="flex space-x-4 mt-4 md:mt-0">
          <button
            onClick={vaciarCarrito}
            className="px-6 py-3 bg-gray-400 hover:bg-gray-500 text-white font-bold rounded-lg transition"
          >
            Vaciar carrito
          </button>

          <Link
            to="/checkout"
            className="px-6 py-3 bg-yellow-600 hover:bg-yellow-700 text-white font-bold rounded-lg transition"
          >
            Ir a checkout
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Carrito;