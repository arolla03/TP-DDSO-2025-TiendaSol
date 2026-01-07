
export const obtenerUrlImagen = (rutaImagen) => {
    if (!rutaImagen) return null;
    
   
    if (rutaImagen.startsWith('http://') || rutaImagen.startsWith('https://')) {
        return rutaImagen;
    }
    
   
    if (rutaImagen.startsWith('/uploads/')) {
        return `http://localhost:8000${rutaImagen}`;
    }
    
  
    return `http://localhost:8000/uploads/${rutaImagen}`;
};