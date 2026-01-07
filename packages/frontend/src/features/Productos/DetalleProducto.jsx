import { useEffect, useState } from "react";
import { useLocation, useParams } from "react-router-dom";
import { getProducto } from "../../services/Producto.service.js";
import ProductoDetalle from "../../components/ProductoDetalle/ProductoDetalle.jsx";
import { useCarrito } from "../../context/CarritoContext.jsx";
import { CircleCheckBig } from "lucide-react";
import Swal from 'sweetalert2';

const DetalleProducto = () => {
  const { id } = useParams();
  const location = useLocation();
  const [producto, setProducto] = useState(location.state?.producto || null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);
  const [agregando, setAgregando] = useState(false);

  const { agregarAlCarrito } = useCarrito();

  useEffect(() => {
    if (!producto) {
      setLoading(true);
      getProducto(id)
        .then((res) => setProducto(res))
        .catch(() => setError(true))
        .finally(() => setLoading(false));
    }
  }, [id, producto]);




  const handleAgregar = (cantidad) => {
  
    agregarAlCarrito({ ...producto, qty: cantidad });
    setAgregando(true);
    setTimeout(() => {

      setAgregando(false);
      Swal.fire({
        position: "top-end",
        icon: "success",
        title: `¡${cantidad} ${cantidad > 1 ? 'unidades agregadas' : 'unidad agregada'}!`,
        showConfirmButton: false,
        timer: 1500,
        toast: true,
        background: '#fefbe',
        color: '#333'
      });
    }, 500); 
  };

  if (loading) {
    return (
      <div className="min-h-screen flex justify-center items-center bg-gray-100">
        <div className="w-12 h-12 rounded-full border-4 border-gray-200 border-t-yellow-600 animate-spin" role="status">
          <span className="sr-only">Cargando producto...</span>
        </div>
      </div>
    );
  }

  if (error || !producto) {
    return (
      <div className="min-h-screen flex justify-center items-center bg-gray-100">
        <div className="text-center">
          <p className="text-xl text-red-600 font-semibold">Producto no encontrado</p>
          <p className="text-gray-500 mt-2">El producto que buscás no existe o fue eliminado</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-gray-100 items-center">
      <ProductoDetalle 
        producto={producto} 
        onAgregar={handleAgregar}
        agregando={agregando}
      />
      
    </div>
  );
};

export default DetalleProducto;