import React, { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useNavigate } from "react-router-dom";

function Carousel({ imagenesSlide }) {
  const [currentSlide, setCurrentSlide] = useState(0);
  const navigate = useNavigate();

  const siguiente = () => {
    setCurrentSlide((i) => (i + 1) % imagenesSlide.length);
  };

  const anterior = () => {
    setCurrentSlide((i) => (i - 1 + imagenesSlide.length) % imagenesSlide.length);
  };

  const goToSlide = (index) => {
    setCurrentSlide(index);
  };

  const handleClickImagen = () => {
    const categoria = imagenesSlide[currentSlide].categoria;
    if (categoria) navigate(`/productos?categoria=${categoria}`);
  };

  return (
    <div className="relative w-screen h-[50vh] md:h-[60vh] overflow-hidden flex justify-center items-center">
      
      {imagenesSlide.map((slide, index) => (
        <img
          key={slide.id || index}
          src={slide.image || slide.src}
          alt={slide.alt}
          onClick={() => handleClickImagen(slide.categoria)}
          className={`absolute inset-0 w-full h-full object-cover brightness-60 ${
            index === currentSlide ? "opacity-100" : "opacity-0"
          }`}
        />
      ))}

     
      <button
        onClick={anterior}
        className="absolute left-6 top-1/2 -translate-y-1/2 bg-white/80 hover:bg-white text-gray-800 p-2 rounded-full shadow-md transition-all z-30"
        aria-label="Anterior"
      >
        <ChevronLeft size={28} />
      </button>

     
      <button
        onClick={siguiente}
        className="absolute right-6 top-1/2 -translate-y-1/2 bg-white/80 hover:bg-white text-gray-800 p-2 rounded-full shadow-md transition-all z-30"
        aria-label="Siguiente"
      >
        <ChevronRight size={28} />
      </button>

     
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2 z-30">
        {imagenesSlide.map((_, index) => (
          <button
            key={index}
            onClick={() => goToSlide(index)}
            className={`w-3 h-3 rounded-full transition-all ${
              index === currentSlide
                ? "bg-yellow-500 w-8"
                : "bg-white/60 hover:bg-white/80"
            }`}
            aria-label={`Ir a imagen ${index + 1}`}
          />
        ))}
      </div>
    </div>
  );
}

export default Carousel;

