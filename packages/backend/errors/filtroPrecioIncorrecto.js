export class ErrorFiltradoPrecioIncorrecto extends Error {
    constructor(precioMin, precioMax) {
        super();
        this.message = "El precio mínimo (" + precioMin + ") debe ser menor al máximo (" + precioMax + ").";
        this.statusCode = 400;
        this.isOperational = true;
    }
}