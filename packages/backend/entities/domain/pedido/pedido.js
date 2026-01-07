import { EstadoPedido } from "../enums/EstadoPedido.js";
import { Moneda } from "../enums/Moneda.js";
import { CambioEstadoPedido } from "./CambioEstadoPedido.js";
import { ItemPedido } from "./itemPedido.js"

export class Pedido {
    static ultimoId = 0; //delegar a base de datos
    constructor({comprador, itemsPedidos, moneda, direccionEntrega}) {
        if (!Array.isArray(itemsPedidos)) {
        throw new Error("itemsPedidos debe ser array");
        }

        this.id = ++Pedido.ultimoId;
        this.comprador = comprador;
        this.itemsPedidos = itemsPedidos;
        this.total = this.calcularTotal();
        this.moneda = moneda || Moneda.PESO_ARG;
        this.direccionEntrega = direccionEntrega;
        this.estado = EstadoPedido.PENDIENTE;
        this.fechaCreacion = new Date();
        this.historialEstados = [];
        

        const estadoInicial = new CambioEstadoPedido(
            this.fechaCreacion,
            this.estado,
            this,
            this.comprador,
            "Pedido creado"
        );
        this.historialEstados.push(estadoInicial);
    }
    
    calcularTotal() {
        this.total = this.itemsPedidos.reduce((acc, item) => acc + item.subtotal(), 0);
        return this.total;
    }

    actualizarEstado(nuevoEstado, responsable, motivo) {

        const estadoActualizado = new CambioEstadoPedido(
            new Date(),
            nuevoEstado,
            this,
            responsable,
            motivo
        );
        this.estado = nuevoEstado;
        this.historialEstados.push(estadoActualizado);
    }

    validarStock() {
        return this.itemsPedidos.every(item =>
        item.tieneStockValido());
    }
}
