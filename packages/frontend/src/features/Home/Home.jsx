import React, {useEffect, useRef, useState} from "react";
import { Link } from "react-router-dom";
import { Star, Volume2, VolumeX } from "lucide-react";
import Carousel from "../../components/Carousel/Carousel.jsx";
import Footer from "../../components/Footer/Footer.jsx";
import ListaProductos from "../../components/ListaProductos/ListaProductos.jsx";
import {getProductosFiltrados} from "../../services/Producto.service";

const Home = () => {
  const productosRef = useRef(null);
  const [productos, setProductos] = useState([]);
  const [lecturaActiva, setLecturaActiva] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    const fetchProductos = async () => {
      setLoading(true);
      setError(false);
      try {
        const respuesta = await getProductosFiltrados(8, 1, 'unidades_vendidas', 'dsc');
        setProductos(respuesta.data || []);
        console.log(respuesta.data);
      } catch (error) {
        console.error("Error al obtener productos destacados:", error);
        setError(true);
      } finally {
        setLoading(false);
      }
    };

    fetchProductos();
  }, []);

  const scrollToProductos = () => {
    productosRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const imagenes = [
    { id: 1, src: "img/publicidadinicial.jpg", alt: "Promo tecnología", categoria: "Tecnologia"},
    { id: 2, src: "img/airel.png", alt: "Promos aire libre", categoria: "Varios"},
    { id: 3, src: "img/promo1.png", alt: "Promo maquillaje", categoria: "Maquillaje"},
  ];

  const speak = (text) => {
    if (!window.speechSynthesis) return;
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = "es-AR";
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(utterance);
  };

  const handleActivarLectura = () => {
    if (!lecturaActiva) {
      speak("Bienvenido a Tienda Sol. Desliza para ver nuestras promos.");
      setLecturaActiva(true);
    } else {
      window.speechSynthesis.cancel();
      setLecturaActiva(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-gray-100 items-center">
    
      <div className="relative w-screen h-[50vh] md:h-[60vh] mt-[5px]">
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center z-10 pointer-events-none">
          <h1 className="text-4xl md:text-6xl font-bold text-yellow-400 drop-shadow-[0_8px_10px_rgba(0,0,0,1)]">
            Bienvenido
          </h1>
          <p className="text-lg md:text-2xl text-white mt-3 drop-shadow-[0_8px_10px_rgba(0,0,0,1)]">
            Explora nuestros productos
          </p>
        </div>
        <Carousel imagenesSlide={imagenes} />
      </div>

     
      <div className="flex flex-col w-full max-w-6xl mt-10 px-4" ref={productosRef}>
        <div className="flex items-center justify-between">
          <div className="flex items-center mb-4">
            <h1 className="text-lg md:text-xl font-bold underline">
              Productos en tendencia
            </h1>
            <Star className="w-5 h-5 md:w-6 md:h-6 text-yellow-500 ml-2" />
          </div>
        </div>

        <ListaProductos productosFiltrados={productos} />
      </div>

     
      <button
        onClick={handleActivarLectura}
        className={`fixed bottom-6 right-6 flex items-center gap-2 px-4 py-2 rounded-full shadow-lg transition z-50 ${
          lecturaActiva
            ? "bg-red-500 hover:bg-red-600 text-white"
            : "bg-yellow-500 hover:bg-yellow-600 text-black"
        }`}
      >
        {lecturaActiva ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
        <span className="hidden sm:inline">
          {lecturaActiva ? "Detener lectura" : "Escuchar página"}
        </span>
      </button>
    </div>
  );
};

export default Home;
