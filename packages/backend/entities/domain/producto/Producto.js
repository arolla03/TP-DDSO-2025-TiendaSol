import { Moneda } from "../enums/Moneda.js";
export class Producto {

    constructor(/*id,*/ vendedor, titulo, descripcion, categorias, precio, moneda = 'PESO_ARG', stock = 0,fotos){
        this.checkPositividad(precio);
        this.checkPositividad(stock);
        this.checkMoneda(moneda);

        //this.id = id;
        this.vendedor = vendedor;
        this.titulo = titulo;
        this.descripcion = descripcion;
        this.categorias = categorias;
        this.precio = precio;
        this.moneda = moneda;
        this.stock = stock;
        this.fotos = fotos || [];
        this.activo = false;
    }

    estaDisponible(cantidadPedida) {
        this.checkPositividad(cantidadPedida);
        return (this.activo && this.stock >= cantidadPedida);
    }

    estaActivo() {
        return this.activo;
    }

            reducirStock(cantidad) {
                this.checkPositividad(cantidad);

                if (this.stock >= cantidad) {
                    this.stock -= cantidad;
                    if (this.stock === 0) {
                        this.activo = false;
                    }
        } else {
            throw new Error("No hay stock suficiente");
        }
    }

    aumentarStock(cantidad) {
        this.checkPositividad(cantidad);
        this.stock += cantidad;
        this.activo = true;
    }
    
    checkPositividad(cantidad) {
        if (cantidad <= 0 || isNaN(cantidad)) {
            throw new Error("La cantidad debe ser un número positivo");
        }
        return true;
    }

    activar() {
        this.activo = true;
    }

    stockDisponible() {
        return this.stock;
    }

    checkMoneda(moneda) {
        if (!Object.values(Moneda).includes(moneda)) {
            throw new Error("Moneda inválida.");
        }
        return true;
    }
}
