export class ErrorProductoNoEncontrado extends Error {
    constructor(id, nombre = null) {
        super();
        if (nombre && nombre !== id) {  // ← Si el nombre no es el ID
            this.message = `El producto "${nombre}" no existe o fue eliminado.`;
        } else {
            this.message = `Producto con id: ${id} no existe.`;
        }
        this.statusCode = 404;
        this.isOperational = true;
    }
}