export class nombreUsuarioEnUsoError extends Error {
    constructor() {
        super();
        this.message = `Nombre de usuario en uso, por favor seleccione otro.`;
        this.statusCode = 409;
        this.isOperational = true;
    }
}