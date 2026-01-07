import { Link, useNavigate } from "react-router-dom";
import { useEffect, useRef, useState } from "react";
import { useCarrito } from "../../context/CarritoContext.jsx";
import { useUsuario } from "../../context/UsuarioContext.js";
import { obtenerUrlImagen } from "../Imagenes/Imagenes.jsx";
import obtenerSimbolo from "../SelectorSimbolosMoneda/SelectorSimbolosMoneda.jsx";
import { Trash2 } from "lucide-react";
import Swal from 'sweetalert2';
import 'sweetalert2/dist/sweetalert2.css';
import { borrarProducto } from "../../services/Producto.service.js";

const ProductCard = ({ producto, onProductoEliminado }) => {
  const { usuario } = useUsuario();
  const navigate = useNavigate();
  const [imagenCargando, setImagenCargando] = useState(true);
  const [cargando, setCargando] = useState(false);
  const [eliminando, setEliminando] = useState(false);
  const imgRef = useRef(null);

  const imagenUrl = producto.fotos && producto.fotos.length > 0 
    ? obtenerUrlImagen(producto.fotos[0]) 
    : null;
  
  const { agregarAlCarrito, carrito } = useCarrito();

  const itemEnCarrito = carrito.find(item => item._id === producto._id);
  const cantidadEnCarrito = itemEnCarrito ? itemEnCarrito.qty : 0;

  const sinStock = cantidadEnCarrito >= producto.stock;

  const estaDeshabilitado = cargando || sinStock;
  const esVendedor = usuario?.tipo === "VENDEDOR";
  const esMiProducto = esVendedor && producto.vendedor?._id === usuario.id;
  const usuarioLogueado = !!usuario;

  useEffect(() => {
    setImagenCargando(true);
    const imgElement = imgRef.current;
    if (imgElement && imgElement.complete) {
      setImagenCargando(false);
    }
  }, [imagenUrl]);

  const handleImageCargado = () => setImagenCargando(false);

  const handleAgregar = (e) => {
    e.stopPropagation();
    agregarAlCarrito({ ...producto, qty: 1 });
  };

  const handleContinuarCompra = () => {
    setCargando(true);
    setTimeout(() => {
      setCargando(false);

      Swal.fire({
        position: "top-end", 
        icon: "success",
        title: "¡Agregado al carrito!", 
        showConfirmButton: false,
        timer: 1500,
        toast: true, 
        animation: false,
        background: '#fefbe', 
        color: '#333'
      });
    }, 500); 
  };

  const handleClickAgregarCarrito = async (e) => {
    e.stopPropagation();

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

    handleAgregar(e);
    handleContinuarCompra();
  };

  const handleEliminar = async (e) => {
    e.preventDefault();
    e.stopPropagation();

    const resultado = await Swal.fire({
      title: '¿Eliminar producto?',
      text: `¿Estás seguro de que deseas eliminar "${producto.titulo}"? Esta acción no se puede deshacer.`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#EAB308',
      cancelButtonColor: '#6B7280',
      confirmButtonText: 'Sí, eliminar',
      cancelButtonText: 'Cancelar'
    });

    if (!resultado.isConfirmed) return;

    setEliminando(true);

    try {
      await borrarProducto(producto._id);

      await Swal.fire({
        title: '¡Eliminado!',
        text: 'El producto ha sido eliminado correctamente.',
        icon: 'success',
        confirmButtonColor: '#EAB308',
        timer: 2000
      });

      if (onProductoEliminado) {
        onProductoEliminado(producto._id);
      }

    } catch (error) {
      console.error('Error al eliminar producto:', error);

      let mensajeError = 'No se pudo eliminar el producto';

      if (error.response) {
        const statusCode = error.response.status;
        
        if (statusCode === 403) {
          mensajeError = 'No tienes permisos para eliminar este producto';
        } else if (statusCode === 404) {
          mensajeError = 'El producto ya no existe';
        } else if (statusCode === 409) {
          mensajeError = 'No puedes eliminar un producto que tiene pedidos pendientes';
        } else if (statusCode === 500) {
          mensajeError = 'Error del servidor. Intenta más tarde.';
        } else {
          mensajeError = error.response.data?.message || mensajeError;
        }
      }

      await Swal.fire({
        title: 'Error al eliminar',
        text: mensajeError,
        icon: 'error',
        confirmButtonColor: '#EF4444'
      });
    } finally {
      setEliminando(false);
    }
  };
  
  return (
    <div className="border rounded-lg overflow-hidden shadow hover:shadow-lg w-full relative">
      {esMiProducto && (
        <button
          onClick={handleEliminar}
          disabled={eliminando}
          className="absolute bottom-2 right-2 z-10 p-2 px-6 bg-red-500 hover:bg-red-600 text-white rounded-lg shadow-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          title="Eliminar producto"
        >
          {eliminando ? (
            <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
          ) : (
            <Trash2 className="w-5 h-5" />
          )}
        </button>
      )}

      <Link to={`/productos/${producto.titulo}`} state={{ producto }} className="block">
        <div className="aspect-square overflow-hidden bg-gray-100 relative">
          {imagenCargando && (
            <div className="absolute inset-0 flex justify-center items-center">
              <div className="w-10 h-10 rounded-full border-4 border-gray-200 border-t-yellow-600 animate-spin" role="status">
                <span className="sr-only">Cargando...</span>
              </div>
            </div>
          )}

          <img
            ref={imgRef}
            src={imagenUrl}
            alt={producto.titulo}
            className={`w-full h-full object-cover transition-opacity duration-300 ${
              imagenCargando ? "opacity-0" : "opacity-100"
            }`}
            onLoad={handleImageCargado}
            onError={handleImageCargado}
          />
        </div>

        <div className="p-4">
          <h2 className="text-lg font-semibold text-gray-800 mb-2"> {producto.titulo} </h2>
          <p className="text-sm text-gray-600 mb-2">Vendido por: {producto.vendedor?.nombre || "Desconocido"}.</p>
          <p className="text-yellow-600 font-bold text-xl mb-3">{obtenerSimbolo(producto.moneda)}{producto.precio}</p>
        </div>
      </Link>

      {!esVendedor && (
        <div className="p-4 pt-0">
          <button 
            className="btn w-full bg-yellow-400 text-white py-2 px-4 sm:py-3 rounded-lg hover:bg-yellow-500 text-sm sm:text-base disabled:bg-gray-400 
            disabled:cursor-not-allowed flex items-center justify-center gap-2" 
            onClick={handleClickAgregarCarrito}
            disabled={estaDeshabilitado}
          >
            {cargando ? (
              <>
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                Agregando al carrito...
              </>
            ) : (
              'Agregar al carrito'
            )}
          </button>
          {sinStock && !cargando && (
            <p className="text-red-600 text-sm text-center mt-2">
              Ya no hay más stock
            </p>
          )}
        </div>
      )}
    </div>
  );
};

export default ProductCard;