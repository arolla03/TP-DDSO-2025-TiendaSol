export class mailEnUsoError extends Error {
    constructor() {
        super();
        this.message = `El mail ingresado ya esta en uso, por favor elija otro.`;
        this.statusCode = 409;
        this.isOperational = true;
    }
}