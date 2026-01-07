export class passwordOUsuarioIncorrectoError extends Error {
    constructor() {
        super();
        this.message = `El nombre de usuario o la contraseña son incorrectos.`;
        this.statusCode = 401;
        this.isOperational = true;
    }
}