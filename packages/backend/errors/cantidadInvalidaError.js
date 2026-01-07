export class cantidadInvalidaError extends Error {
    constructor(id, cant) {
        super();
        this.message = "La cantidad solicitada para id: " + id + " no es válida.";
        this.statusCode = 400;
        this.isOperational = true;
    }
}