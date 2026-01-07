export class ErrorProductoNoDisponible extends Error {
    constructor(nombreProducto, stockDisponible, stockSolicitado) {
        super();
        this.message = `No hay suficiente stock de "${nombreProducto}". Stock disponible: ${stockDisponible}, solicitado: ${stockSolicitado}.`;
        this.statusCode = 409;
        this.isOperational = true;
    }
}