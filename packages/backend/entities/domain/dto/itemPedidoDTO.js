export class ItemPedidoDTO {
    constructor({ producto, cantidad, precioUnitario }) {
        this.producto = producto;
        this.cantidad = cantidad;
        this.precioUnitario = precioUnitario;
        this.subtotal = precioUnitario * cantidad;
    }

    static from(item) {
        return new ItemPedidoDTO({
            producto: item.producto,
            cantidad: item.cantidad,
            precioUnitario: item.precioUnitario
        });
    }
}