export class CampoFaltanteError extends Error {
    constructor(camposFaltantes) {
        super();
        this.message = `Faltan campos requeridos: ${camposFaltantes.join(', ')}`;
        this.statusCode = 400;
        this.isOperational = true;
    }
}