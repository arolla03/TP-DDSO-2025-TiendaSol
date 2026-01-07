import React from "react";

const Contacto = () => {
  const handleSubmit = (event) => {
    event.preventDefault(); 
    alert("Se envio el mensaje");
  };

  return ( 
    <div className="min-h-screen flex flex-col items-center justify-start bg-gray-100 p-6">
      <h1 className="text-3xl font-bold text-yellow-700 mb-4">Contacto</h1>
      <p className="text-yellow-900 mb-8">
        Si tienes alguna pregunta, no dudes en contactarnos.
      </p>

      <form
        onSubmit={handleSubmit}
        className="bg-white p-6 rounded-2xl shadow-md w-full max-w-md"
      >
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Nombre
        </label>
        <input
          type="text"
          className="w-full border border-gray-300 rounded-lg p-2 mb-4"
          placeholder="Tu nombre"
        />
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Correo electronico
        </label>
        <input className="input validator w-full border border-gray-300 rounded-lg p-2 mb-4" type="email" required placeholder="ejemplo@ejemplo.com" />
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Telefono
        </label>
        <input type="tel" className="input validator tabular-nums w-full border border-gray-300 rounded-lg p-2 mb-4" required placeholder="Telefono" 
        pattern="[0-9]*" minlength="10" maxlength="10" title="Must be 10 digits" />
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Mensaje
        </label>
        <textarea
          className="w-full border border-gray-300 rounded-lg p-2 mb-4"
          rows="4"
          placeholder="Escribe el mensaje aca"
        />
        <button
          type="submit"
          className="bg-yellow-500 hover:bg-yellow-600 text-white font-semibold px-4 py-2 rounded-lg"
        >
          Enviar
        </button>
      </form>
    </div>
  );
};

export default Contacto;
