import React from 'react';
import ProductCard from "./ProductCard";

const ListaProductos = ({ productosFiltrados, onProductoEliminado }) => {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
      {productosFiltrados.map((producto) => (

        <ProductCard key={producto._id || producto.titulo} producto={producto} onProductoEliminado={onProductoEliminado}/>
        
      ))}
    </div>
  );
}

export default ListaProductos;