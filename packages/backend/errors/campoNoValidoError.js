export class campoNoValidoError extends Error {
    constructor(campo) {
        super();
        this.message = "El campo: " + campo + " no es un campo válido.";
        this.statusCode = 400;
        this.isOperational = true;
    }
}