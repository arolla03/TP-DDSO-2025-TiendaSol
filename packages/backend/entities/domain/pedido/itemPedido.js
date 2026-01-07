export class ItemPedido {
    constructor(productoId, cantidad, precioUnitario) {
        this.producto = productoId;
        this.cantidad = cantidad;
        this.precioUnitario = precioUnitario;
    }

    subtotal() {
        return this.precioUnitario * this.cantidad;
    }

    tieneStockValido() {
        return this.producto.estaDisponible(this.cantidad);
    }
}