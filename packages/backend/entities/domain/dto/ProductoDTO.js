import { Moneda } from "../enums/Moneda.js";
export class ProductoDTO {

    constructor(_id, vendedor, titulo, descripcion, categorias, precio, moneda = 'PESO_ARG', fotos, stock, unidades_vendidas) {
        this._id = _id;
        this.vendedor = vendedor;
        this.titulo = titulo;
        this.descripcion = descripcion;
        this.categorias = categorias;
        this.precio = precio;
        this.moneda = moneda;
        this.fotos = fotos || [];
        this.stock = stock;
        this.unidades_vendidas = unidades_vendidas;
    }
}