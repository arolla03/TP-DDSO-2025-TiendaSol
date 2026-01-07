
export const obtenerUrlImagen = (rutaImagen) => {
    if (!rutaImagen) return null;
    
   
    if (rutaImagen.startsWith('http://') || rutaImagen.startsWith('https://')) {
        return rutaImagen;
    }
    
   
    if (rutaImagen.startsWith('/uploads/')) {
        return `https://ddsogrupo8-1-0.onrender.com${rutaImagen}`;
    }
    
  
    return `https://ddsogrupo8-1-0.onrender.com/uploads/${rutaImagen}`;
};