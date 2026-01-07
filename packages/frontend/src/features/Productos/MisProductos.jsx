import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import ListaProductos from '../../components/ListaProductos/ListaProductos';
import { getProductosFiltrados } from "../../services/Producto.service";
import { useUsuario } from "../../context/UsuarioContext";
import Swal from "sweetalert2";
import { useNavigate } from 'react-router-dom';

const MisProductos = () => {
  const [productos, setProductos] = useState([]);
  const [error, setError] = useState(false);
  const [loading, setLoading] = useState(false);
  const { usuario } = useUsuario();
  const navigate = useNavigate();

  const esComprador = usuario?.tipo === "COMPRADOR";

  useEffect(() => {
    if (esComprador) {
      Swal.fire({
        title: 'Acceso denegado',
        text: 'Los Compradores no pueden acceder a esta sección',
        icon: 'error',
        confirmButtonColor: '#EAB308'
      }).then(() => {
        navigate('/');
      });
    }
  }, [usuario, navigate, esComprador]);

  const fetchMisProductos = async () => {
    if (usuario === null) {
      setLoading(true);
      return;
    }
    
    if (!usuario?.id) {
      setProductos([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(false);
    
    try {
      const respuesta = await getProductosFiltrados(
        1000, 
        1, 
        'precio', 
        'asc', 
        { vendedor: usuario.id }
      );
      
      setProductos(respuesta.data || []);
    } catch (error) {
      console.error("Error al obtener mis productos:", error);
      setError(true);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMisProductos();
  }, [usuario]);

  const handleProductoEliminado = (productoId) => {
    setProductos(prev => prev.filter(p => p._id !== productoId));
  };

  const renderContenido = () => {
    if (loading) {
      return (
        <div className="flex justify-center items-center py-12">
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
        <div className="text-center py-12">
          <div className="text-red-600 mb-4">
            <p className="text-xl font-semibold">Error al cargar tus productos</p>
            <p className="text-sm text-gray-500 mt-2">
              Esto puede ser un error de conexión o porque aún no has iniciado sesión.
            </p>
          </div>
          <button
            onClick={fetchMisProductos}
            className="px-6 py-2 bg-yellow-500 hover:bg-yellow-600 text-white rounded-lg transition"
          >
            Reintentar
          </button>
        </div>
      );
    }

    if (productos.length === 0) {
      return (
        <div className="text-center py-12">
          <p className="text-xl text-gray-600">No tienes productos publicados</p>
          <p className="text-sm text-gray-500 mt-2">
            ¡Haz clic en "Publicar un producto" para empezar a vender!
          </p>
        </div>
      );
    }

    return (
      <ListaProductos 
        productosFiltrados={productos} 
        onProductoEliminado={handleProductoEliminado}
      />
    );
  };

  return (
    <div className="min-h-screen flex flex-col bg-gray-100 items-center p-6">
      <div className="w-full max-w-7xl flex flex-col sm:flex-row justify-between sm:items-center mb-6 gap-4">
        <div>
          <h1 className="text-4xl font-bold text-yellow-600 mb-2">
            Productos Publicados
          </h1>
          <p className="text-lg text-yellow-900">
            Aquí puedes ver y gestionar tus publicaciones.
          </p>
        </div>

        <Link
          to="/publicar"
          className="w-full sm:w-auto px-6 py-3 bg-yellow-600 hover:bg-yellow-700 text-white rounded-lg transition font-semibold shadow whitespace-nowrap"
        >
          + Publicar un producto
        </Link>
      </div>

      <div className="w-full max-w-7xl mt-6">
        {renderContenido()}
      </div>
    </div>
  );
};

export default MisProductos;