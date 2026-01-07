import {Producto} from "./Producto.js";

class Publicacion {
    constructor(ProductosYCantidad, Usuario) {

        this.productos = ProductosYCantidad.map(p => {
            if (p.producto instanceof Producto &&
                typeof p.cantidad === "number" &&
                p.cantidad > 0) {
                return { producto: p.producto, cantidad: p.cantidad };
            } else if (p instanceof Producto) {
                return { producto: p, cantidad: 1 };
            } else {
                throw new Error(
                    "Cada elemento debe ser un Producto o un objeto { producto, cantidad (mayor a 0) }"
                );
            }
        });

        this.usuario = Usuario;
        this.fecha = new Date();
        this.activo = false;
    }

    sumarProducto(producto, cantidad = 1) {
        if (!(producto instanceof Producto) ||
            typeof cantidad !== "number" ||
            cantidad <= 0) {
            throw new Error("Producto inválido o cantidad no positiva");
        }

        const existente = this.productos.find(p => p.producto === producto);
        if (existente) {
            existente.cantidad += cantidad;
        } else {
            this.productos.push({ producto, cantidad });
        }
    }

    sacarProducto(producto) {
        if (!(producto instanceof Producto)) {
            throw new Error("Producto inválido");
        }
        this.productos = this.productos.filter(p => p.producto !== producto);
    }

    despausar() {
        if (this.activo) {
            throw new Error("La publicación ya está activada");
        }
        this.activo = true;
    }

    pausar() {
        if (!this.activo) {
            throw new Error("La publicación ya está pausada");
        }
        this.activo = false;
    }

    getPrecio() {
        return this.productos.reduce((total, p) => total + p.producto.precio * p.cantidad, 0);
    }
}

export { Publicacion };
//TODO: CONSIDERAR RELACION CON PEDIDO