export class ErrorPedidoVacio extends Error {
    constructor() {
        super();
        this.message = "El pedido debe contener al menos un item.";
        this.statusCode = 400;
        this.isOperational = true;
    }
}