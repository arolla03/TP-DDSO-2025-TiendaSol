import React, { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import ListaProductos from "../../components/ListaProductos/ListaProductos";
import { getProductosFiltrados } from "../../services/Producto.service";
import { Volume2, VolumeX } from "lucide-react";

const Productos = () => {
  const location = useLocation();
  const navigate = useNavigate();

  const [nombreProducto, setNombreProducto] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [minPrice, setMinPrice] = useState("");
  const [descripcion, setDescripcion] = useState("");
  const [categoria, setCategoria] = useState("");
  const [moneda, setMoneda] = useState("");

  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(20);
  const [ordenarPor, setOrdenarPor] = useState("precio");
  const [ordenamiento, setOrdenamiento] = useState("asc");

  const [productos, setProductos] = useState([]);
  const [totalPaginas, setTotalPaginas] = useState(1);
  const [error, setError] = useState(false);
  const [loading, setLoading] = useState(false);
  const [lecturaActiva, setLecturaActiva] = useState(false);
  const [erroresForm, seterroresForm] = useState({});

  const leerProductos = () => {
    if (!lecturaActiva) {
      const texto = productos
        .map((p, i) => `Producto ${i + 1}: ${p.titulo || "sin nombre"}, precio ${p.precio || "desconocido"}, ${p.moneda || "pesos"}.`)
          .join(" ");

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

  useEffect(() => {
    const fetchProductos = async () => {
      setLoading(true);
      setError(false);

      const params = new URLSearchParams(location.search);
      const filtrosDesdeURL = Object.fromEntries(params.entries());

      const pageActual = Number(filtrosDesdeURL.page) || 1;
      const limitActual = Number(filtrosDesdeURL.limit) || 20;
      const ordenarPorActual = filtrosDesdeURL.ordenarPor || "precio";
      const ordenamientoActual = filtrosDesdeURL.ordenamiento || "asc";

      setPage(pageActual);
      setLimit(limitActual);
      setOrdenarPor(ordenarPorActual);
      setOrdenamiento(ordenamientoActual);
      setNombreProducto(filtrosDesdeURL.nombreProducto || "");
      setMaxPrice(filtrosDesdeURL.maxPrice || "");
      setMinPrice(filtrosDesdeURL.minPrice || "");
      setDescripcion(filtrosDesdeURL.descripcion || "");
      setCategoria(filtrosDesdeURL.categoria || "");
      setMoneda(filtrosDesdeURL.moneda || "");

      delete filtrosDesdeURL.page;
      delete filtrosDesdeURL.limit;
      delete filtrosDesdeURL.ordenarPor;
      delete filtrosDesdeURL.ordenamiento;

      try {
        const respuesta = await getProductosFiltrados(
            limitActual,
            pageActual,
            ordenarPorActual,
            ordenamientoActual,
            filtrosDesdeURL
        );

        setProductos(respuesta.data || []);
        setTotalPaginas(respuesta.totalPaginas || 1);
      } catch (error) {
        console.error("Error al obtener productos:", error.response || error.message);
        setError(true);
      } finally {
        setLoading(false);
      }
    };

    fetchProductos();
  }, [location.search]);
  
  const handleSubmitFiltros = (e) => {
    e.preventDefault();
    seterroresForm({});

    let errores = {};
    const precioMax = Number(maxPrice);
    const precioMin = Number(minPrice);
    if (maxPrice && precioMax < 0) {
      errores.maxPrice = "Introduzca un precio máximo > 0";
     
    }
    
    if (minPrice && precioMin < 0) {
      errores.minPrice = "Introduzca un precio mínimo > 0";
      
    }

    if (Object.keys(errores).length > 0) {
      seterroresForm(errores);
      return;
    }
    
    const params = new URLSearchParams();
    if (nombreProducto) params.set("nombreProducto", nombreProducto);
    if (maxPrice) {
      if(maxPrice < 0) {

      }
      else { params.set("maxPrice", maxPrice); }
      }
    if (minPrice) params.set("minPrice", minPrice);
    if (descripcion) params.set("descripcion", descripcion);
    if (categoria) params.set("categoria", categoria);
    if (moneda) params.set("moneda", moneda);

    params.set("ordenarPor", ordenarPor);
    params.set("ordenamiento", ordenamiento);
    params.set("limit", limit);
    params.set("page", 1);

    navigate(`?${params.toString()}`, { replace: true });
  };

  const handleLimpiadoFiltro = () => {
    setMaxPrice("");
    setMinPrice("");
    seterroresForm({});
    navigate(location.pathname, { replace: true });
  };

  const handleLimitChange = (e) => {
    const newLimit = Number(e.target.value);
    const currentParams = new URLSearchParams(location.search);
    currentParams.set("limit", newLimit);
    currentParams.set("page", 1);
    navigate(`?${currentParams.toString()}`, { replace: true });
  };

  const handlePageChange = (newPage) => {
    const currentParams = new URLSearchParams(location.search);
    currentParams.set("page", newPage);
    navigate(`?${currentParams.toString()}`, { replace: true });
  };

  const handleOrdenamientoChange = (e) => {
    setOrdenamiento(e.target.value);
  };

  const handleOrdenarPorChange = (e) => {
    setOrdenarPor(e.target.value);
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
          <div className="text-center py-12 text-red-600">
            <p className="text-xl">Error al cargar los productos</p>
            <p className="text-sm text-gray-500 mt-2">Intenta de nuevo más tarde.</p>
          </div>
      );
    }

    if (productos.length === 0) {
      return (
          <div className="text-center py-12">
            <p className="text-xl text-gray-600">No se encontraron productos</p>
            <p className="text-sm text-gray-500 mt-2">Intenta con otros filtros</p>
          </div>
      );
    }

    return <ListaProductos productosFiltrados={productos} />;
  };

  return (
      <div className="min-h-screen flex flex-col bg-gray-100 items-center p-6">
        <h1 className="text-4xl font-bold text-yellow-600 mb-3">Nuestros Productos</h1>
        <p className="text-lg text-yellow-900">Acá podés ver todos nuestros productos</p>

        <form
            onSubmit={handleSubmitFiltros}
            className="w-full max-w-7xl mt-6 bg-white p-4 rounded-lg shadow"
        >
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <InputFiltro
                label="Buscar por nombre"
                type="text"
                placeholder="Introduce un producto"
                value={nombreProducto}
                onChange={(e) => setNombreProducto(e.target.value)}
            />

            <InputFiltro
                label="Buscar por descripción"
                type="text"
                placeholder="Introduce una descripción"
                value={descripcion}
                onChange={(e) => setDescripcion(e.target.value)}
            />

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Categoría
              </label>
              <select
                  value={categoria}
                  onChange={(e) => setCategoria(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-yellow-500 focus:border-transparent"
              >
                <option value="">Todas las categorías</option>
                <option value="Tecnologia">Tecnología</option>
                <option value="Vestimenta">Vestimenta</option>
                <option value="Maquillaje">Maquillaje</option>
                <option value="Automoviles">Automóviles</option>
                <option value="Libros">Libros</option>
                <option value="Decoracion">Decoración</option>
                <option value="Utilidad">Utilidad</option>
                <option value="Audio">Audio</option>
                <option value="Varios">Varios</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Moneda
              </label>
              <select
                  value={moneda}
                  onChange={(e) => setMoneda(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-yellow-500 focus:border-transparent"
              >
                <option value="">Todas las monedas</option>
                <option value="PESO_ARG">Peso Argentino</option>
                <option value="DOLAR_USA">Dólar Estadounidense</option>
                <option value="REAL">Real Brasileño</option>
              </select>
            </div>

            <InputFiltro
                label="Precio mínimo"
                type="number"
                placeholder="Introduce el precio mínimo"
                value={minPrice}
                onChange={(e) => setMinPrice(e.target.value)}
            error={erroresForm.minPrice}
            />

            <InputFiltro
                label="Precio máximo"
                type="number"
                placeholder="Introduce el precio máximo"
                value={maxPrice}
                onChange={(e) => setMaxPrice(e.target.value)}
                error={erroresForm.maxPrice}
            />

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Resultados por página
              </label>
              <select
                  value={limit}
                  onChange={handleLimitChange}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-yellow-500 focus:border-transparent"
              >
                <option value={10}>10</option>
                <option value={20}>20</option>
                <option value={50}>50</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Ordenar por
              </label>
              <select
                  value={ordenarPor}
                  onChange={handleOrdenarPorChange}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-yellow-500 focus:border-transparent"
              >
                <option value="precio">Precio</option>
                <option value="unidades_vendidas">Popularidad</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Ordenamiento
              </label>
              <select
                  value={ordenamiento}
                  onChange={handleOrdenamientoChange}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-yellow-500 focus:border-transparent"
              >
                <option value="asc">Menor a mayor</option>
                <option value="desc">De mayor a menor</option>
              </select>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-4 mt-4">
            <button
                type="submit"
                className="w-full sm:w-auto px-6 py-2 bg-yellow-600 hover:bg-yellow-700 text-white rounded-lg transition"
            >
              Buscar
            </button>

            <button
                type="button"
                onClick={handleLimpiadoFiltro}
                className="w-full sm:w-auto px-6 py-2 bg-gray-200 hover:bg-gray-300 text-gray-800 rounded-lg transition"
            >
              Limpiar filtros
            </button>
          </div>
        </form>

        <div className="w-full max-w-7xl mt-6">{renderContenido()}</div>

        {!loading && !error && productos.length > 0 && (
            <div className="w-full max-w-7xl mt-6 flex justify-center items-center gap-4">
              <button
                  onClick={() => handlePageChange(page - 1)}
                  disabled={page === 1}
                  className="px-4 py-2 bg-white border border-gray-300 rounded-lg shadow disabled:opacity-50"
              >
                Anterior
              </button>

              <span className="text-gray-700">
            Página {page} de {totalPaginas}
          </span>

              <button
                  onClick={() => handlePageChange(page + 1)}
                  disabled={page >= totalPaginas}
                  className="px-4 py-2 bg-white border border-gray-300 rounded-lg shadow disabled:opacity-50"
              >
                Siguiente
              </button>
            </div>
        )}
        <button
            onClick={leerProductos}
            className={`fixed bottom-6 right-6 flex items-center gap-2 px-4 py-2 rounded-full shadow-lg transition z-50 ${
                lecturaActiva
                    ? "bg-red-500 hover:bg-red-600 text-white"
                    : "bg-yellow-500 hover:bg-yellow-600 text-black"
            }`}
        >
          {lecturaActiva ? <VolumeX size={20} /> : <Volume2 size={20} />}
          <span className="hidden sm:inline">{lecturaActiva ? "Detener lectura" : "Leer productos"}</span>
        </button>

      </div>
  );
};



const InputFiltro = ({ label, error,...props }) => (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-2">
        {label}
      </label>
      <input
          {...props}
      className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:border-transparent ${error ? "border-red-500 focus:ring-red-500" : "border-gray-300 focus:ring-yellow-500"}`}
      />
      {error && (
        <p className="text-red-600 text-sm mt-1">{error}</p>
      )}
    </div>
);

export default Productos;