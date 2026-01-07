export class ErrorUsuarioNoEncontrado extends Error {
    constructor(id) {
        super();
        this.message = "Usuario con id: " + id + " no existe.";
        this.statusCode = 404;
        this.isOperational = true;
    }
}