import React, { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useUsuario } from "../../context/UsuarioContext.js";
import { obtenerUrlImagen } from "../Imagenes/Imagenes.jsx";
import obtenerSimbolo from "../SelectorSimbolosMoneda/SelectorSimbolosMoneda.jsx";
import { Volume2, VolumeX } from "lucide-react";
import { useCarrito } from "../../context/CarritoContext.jsx";
import Swal from 'sweetalert2';
import 'sweetalert2/dist/sweetalert2.css';

const ProductoDetalle = ({ producto, onAgregar, agregando = false }) => {
  const { usuario } = useUsuario();
  const navigate = useNavigate();
  const [indexActual, setIndexActual] = useState(0);
  const [cantidad, setCantidad] = useState(1);
  const [imagenCargando, setImagenCargando] = useState(true);
  const [lecturaActiva, setLecturaActiva] = useState(false);
  const { carrito } = useCarrito();
  const imgRef = useRef(null);

  const esVendedor = usuario?.tipo === "VENDEDOR";
  const usuarioLogueado = !!usuario;

  const totalFotos = producto.fotos.length;
  const fotoPrincipal =
    producto.fotos && producto.fotos.length > 0
      ? obtenerUrlImagen(producto.fotos[indexActual])
      : null;

  const handleSiguiente = () =>
    setIndexActual((prev) => (prev + 1) % totalFotos);
  const handleAnterior = () =>
    setIndexActual((prev) => (prev - 1 + totalFotos) % totalFotos);

  const handleImageCargado = () => setImagenCargando(false);
  
  useEffect(() => {
    setImagenCargando(true);
    const imgElement = imgRef.current;
    if (imgElement && imgElement.complete) {
      setImagenCargando(false);
    }
  }, [fotoPrincipal]);

  const leerProductos = () => {
    if (!lecturaActiva) {
      const texto = `Producto: ${producto.titulo || "sin nombre"}. 
                     Precio: ${producto.precio || "desconocido"}${producto.moneda || "pesos"} . 
                     Categorías: ${(producto.categorias || []).map(cat => cat.nombre || cat).join(", ") || "sin categoría"}. 
                     Descripción: ${producto.descripcion || "sin descripción"}. 
                     Stock disponible: ${producto.stock || "no especificado"}. 
                     Vendido por: ${producto.vendedor.nombre || "desconocido"}.`;

      const speech = new SpeechSynthesisUtterance(texto);
      speech.lang = "es-AR";
      speech.rate = 1;

      window.speechSynthesis.speak(speech);
      setLecturaActiva(true);

      speech.onend = () => setLecturaActiva(false);
    } else {
      window.speechSynthesis.cancel();
      setLecturaActiva(false);
    }
  };
    const itemEnCarrito = carrito.find(item => item._id === producto._id);
    const cantidadEnCarrito = itemEnCarrito ? itemEnCarrito.qty : 0;
    const stockDisponibleActual = producto.stock - cantidadEnCarrito;
    const sinStockTotal = stockDisponibleActual <= 0;
    const estaDeshabilitado = agregando || sinStockTotal;

    const handleCantidadChange = (e) => {
      const val = parseInt(e.target.value);
      if (stockDisponibleActual <= 0) {
        setCantidad(1);
        return;
      }
      if (val >= 1 && val <= stockDisponibleActual) setCantidad(val);
    };

  useEffect(() => {
    if (stockDisponibleActual <= 0) {
      setCantidad(1);
    } else if (cantidad > stockDisponibleActual) {
      setCantidad(stockDisponibleActual);
    } else if (cantidad < 1) {
      setCantidad(1);
    }
  }, [stockDisponibleActual]);

  const handleClickAgregarCarrito = async () => {

    if (!usuarioLogueado) {
      const resultado = await Swal.fire({
        title: 'Debes iniciar sesión',
        text: 'Para agregar productos al carrito necesitas iniciar sesión',
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#EAB308',
        cancelButtonColor: '#6B7280',
        confirmButtonText: 'Iniciar sesión',
        cancelButtonText: 'Cancelar'
      });

      if (resultado.isConfirmed) {
        navigate('/login');
      }
      return;
    }

    onAgregar(cantidad);
  };

  return (
    <>
      <div className="bg-white rounded-lg shadow-lg overflow-hidden max-w-4xl mx-auto p-4 md:flex lg:mt-32 md:mt-20 sm:mt-2">
        <div className="md:w-1/2 p-4">
          <div className="aspect-square bg-gray-100 rounded-lg overflow-hidden mb-4 relative">
            {imagenCargando && (
              <div className="absolute inset-0 flex justify-center items-center">
                <div
                  className="w-10 h-10 rounded-full border-4 border-gray-200 border-t-yellow-600 animate-spin"
                  role="status"
                >
                  <span className="sr-only">Cargando...</span>
                </div>
              </div>
            )}

            <img
              ref={imgRef}
              src={fotoPrincipal}
              alt={producto.titulo}
              className={`w-full h-full object-cover transition-opacity duration-300 ${
                imagenCargando ? "opacity-0" : "opacity-100"
              }`}
              onLoad={handleImageCargado}
              onError={handleImageCargado}
            />
          </div>

          {totalFotos > 1 && (
            <div className="flex space-x-2 justify-center">
              {producto.fotos.map((foto, i) => (
                <button
                  key={i}
                  onClick={() => setIndexActual(i)}
                  className={`w-16 h-16 rounded-md overflow-hidden border-2 ${
                    i === indexActual
                      ? "border-yellow-600"
                      : "border-transparent"
                  }`}
                >
                  <img
                    src={obtenerUrlImagen(foto)}
                    alt={`Miniatura ${i + 1}`}
                    className="w-full h-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="md:w-1/2 p-6 flex flex-col justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">
              {producto.titulo}
            </h1>
            <p className="text-xl text-gray-500 mb-2">
              Categorías:{" "}
              {producto.categorias.map((cat) => cat.nombre || cat).join(", ")}
            </p>
            <p className="text-gray-600 text-sm mb-4">
              Vendido por: {producto.vendedor?.nombre || 'Vendedor no disponible'}
            </p>
            <p className="text-4xl font-extrabold text-yellow-700 mb-4">
              {obtenerSimbolo(producto.moneda)}{producto.precio}
            </p>
            <p className="text-gray-700 whitespace-pre-wrap mb-2">
              {producto.descripcion}
            </p>
            <p className="text-sm text-gray-500 mb-4">
              Stock disponible: {stockDisponibleActual}
            </p>

  
            {!esVendedor && (
              <>
                <div className="flex items-center mb-4">
                  <label className="mr-2 font-semibold">Cantidad:</label>
                  <input
                    type="number"
                    min="1"
                    max={producto.stock}
                    value={cantidad}
                    onChange={handleCantidadChange}
                    className="w-20 p-1 border rounded"
                  />
                </div>

                <button
                  onClick={handleClickAgregarCarrito}
                  disabled={estaDeshabilitado}
                  className="w-full mt-4 px-6 py-3 bg-yellow-600 hover:bg-yellow-700 text-white font-bold rounded-lg transition disabled:bg-gray-400 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  {agregando ? (
                    <>
                      <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      Agregando al carrito...
                    </>
                  ) : (
                    'Agregar al carrito'
                  )}
                </button>

          
                {sinStockTotal && !agregando && (
                  <p className="text-red-600 text-sm text-center mt-2">
                    Ya no hay más stock
                  </p>
                )}
              </>
            )}

            {esVendedor && (
              <div className="mt-4 p-3 bg-red-100 border border-red-300 rounded-lg">
                <p className="text-red-700 text-sm">
                  Como vendedor, no podés agregar productos al carrito.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>

      <button
        onClick={leerProductos}
        className={`fixed bottom-6 right-6 flex items-center gap-2 px-4 py-2 rounded-full shadow-lg transition z-50 ${
          lecturaActiva
            ? "bg-red-500 hover:bg-red-600 text-white"
            : "bg-yellow-500 hover:bg-yellow-600 text-black"
        }`}
      >
        {lecturaActiva ? <VolumeX size={20} /> : <Volume2 size={20} />}
        <span className="hidden sm:inline">
          {lecturaActiva ? "Detener lectura" : "Leer productos"}
        </span>
      </button>
    </>
  );
};



export default ProductoDetalle;