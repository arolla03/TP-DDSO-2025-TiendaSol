export class accesoARecursoAjeno extends Error {
    constructor(message) {
        super();
        this.message = message || "Esta intentado acceder a un recurso ajeno...";
        this.statusCode = 403;
        this.isOperational = true;
    }
}