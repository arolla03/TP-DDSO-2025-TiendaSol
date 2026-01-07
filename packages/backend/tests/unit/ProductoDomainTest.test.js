import {Producto} from "../../entities/domain/producto/Producto.js"
import { TipoUsuario } from "../../entities/domain/enums/TipoUsuario.js"
import {Categoria} from "../../entities/domain/producto/Categoria.js"
import { Usuario } from "../../entities/domain/usuario.js";
import { describe, expect, jest } from '@jest/globals';

describe("Reglas de negocio", () => {
    let productoNuevo;
    let usuario, categoria;
    beforeEach(() => {
        jest.clearAllMocks();
         usuario = new Usuario(23, "Juan", "juanEmprende@gmail.com", "114598-3433", TipoUsuario.VENDEDOR, new Date(1995, 11, 25));
        categoria = new Categoria("Librería");
    });

    test("No se puede crear un producto con precio negativo.", () => {
        expect(() => new Producto(usuario, "Sacapuntas", "Sacapuntas maped", categoria, -500, 'PESO_ARG', 150, ["https://www.papelerabariloche.com.ar/img/p/151455/1.jpeg?quality=95&width=490&height=350&mode=max&upscale=false"])
                ).toThrow("La cantidad debe ser un número positivo");
    })

    test("No se puede crear un producto con precio = 0.", () => {
        expect(() => new Producto(usuario, "Sacapuntas", "Sacapuntas maped", categoria, 0, 'PESO_ARG', 150, ["https://www.papelerabariloche.com.ar/img/p/151455/1.jpeg?quality=95&width=490&height=350&mode=max&upscale=false"])
        ).toThrow("La cantidad debe ser un número positivo");
    })

    test("No se puede crear un producto con stock negativo.", () => {
        expect(() => new Producto(usuario, "Sacapuntas", "Sacapuntas maped", categoria, 500, 'PESO_ARG', -150, ["https://www.papelerabariloche.com.ar/img/p/151455/1.jpeg?quality=95&width=490&height=350&mode=max&upscale=false"])
        ).toThrow("La cantidad debe ser un número positivo");
    })

    test("No se puede crear un producto con stock = 0.", () => {
        expect(() => new Producto(usuario, "Sacapuntas", "Sacapuntas maped", categoria, 500, 'PESO_ARG', 0, ["https://www.papelerabariloche.com.ar/img/p/151455/1.jpeg?quality=95&width=490&height=350&mode=max&upscale=false"])
        ).toThrow("La cantidad debe ser un número positivo");
    })

    test("No se puede crear un producto con moneda no declarada.", () => {
        expect(() => new Producto(usuario, "Sacapuntas", "Sacapuntas maped", categoria, 500, 'PESO_MARTE', 10, ["https://www.papelerabariloche.com.ar/img/p/151455/1.jpeg?quality=95&width=490&height=350&mode=max&upscale=false"])
        ).toThrow("Moneda inválida.");
    })

    test("Un producto recién creado tiene estado inactivo.", () => {
        productoNuevo = new Producto(usuario, "Sacapuntas", "Sacapuntas maped", categoria, 500, 'PESO_ARG', 150, ["https://www.papelerabariloche.com.ar/img/p/151455/1.jpeg?quality=95&width=490&height=350&mode=max&upscale=false"])
        expect(productoNuevo.activo).toBe(false);
    })

});

describe("Disponibilidad producto", () => {

    let producto;

    beforeEach(() => {
        jest.clearAllMocks();
        const usuario = new Usuario(23, "Juan", "juanEmprende@gmail.com", "114598-3433", TipoUsuario.VENDEDOR, new Date(1995, 11, 25));
        const categoria = new Categoria("Librería");
        producto = new Producto(usuario, "Sacapuntas", "Sacapuntas maped", categoria, 500, 'PESO_ARG', 150, ["https://www.papelerabariloche.com.ar/img/p/151455/1.jpeg?quality=95&width=490&height=350&mode=max&upscale=false"])
            
    });

    test("Un producto está disponible si está activo y se le pide una cantidad menor a su stock",() => {
        producto.activar();
        expect(producto.estaDisponible(100)).toBe(true);
    })   

    test("Un producto no es disponible si está inactivo, incluso si la cantidad solicitada es menor o igual a su stock.", () => {
        expect(producto.estaDisponible(100)).toBe(false);
    })   

    test("Un producto no está disponible si está activo y se le pide una cantidad mayor a su stock", () => {
        producto.activar();
        expect(producto.estaDisponible(300)).toBe(false);
    })   
    
    test("Un producto no está disponible si no está activo y se le pide una cantidad mayor a su stock", () => {
        expect(producto.estaDisponible(300)).toBe(false);
    })
});

describe("Variaciones de stock del producto", () => {
    let productoStock;
    beforeEach(() => {
        jest.clearAllMocks();
        const usuario = new Usuario(23, "Juan", "juanEmprende@gmail.com", "114598-3433", TipoUsuario.VENDEDOR, new Date(1995, 11, 25));
        const categoria = new Categoria("Librería");
        const categoria2 = new Categoria("Música");
        productoStock = new Producto(usuario, "Sacapuntas", "Sacapuntas maped", categoria, 500, 'PESO_ARG', 150, ["https://www.papelerabariloche.com.ar/img/p/151455/1.jpeg?quality=95&width=490&height=350&mode=max&upscale=false"])
        productoStock.activar();
    });

    test("Un producto aumenta su stock si se le pasa un stock positivo", () => {
        productoStock.aumentarStock(100);
        expect(productoStock.stockDisponible()).toBe(250);
    })   

    test("Un producto no aumenta su stock si se le pasa un stock negativo", () => {
        expect(() => productoStock.aumentarStock(-100))
            .toThrow("La cantidad debe ser un número positivo");
        expect(productoStock.stockDisponible()).toBe(150);
    })   

    test("Un producto con stock pasa a estar inactivo cuando se le reduce todo su stock", () => {
        expect(productoStock.estaActivo()).toBe(true);
        productoStock.reducirStock(productoStock.stockDisponible());
        expect(productoStock.estaActivo()).toBe(false);
        expect(productoStock.stockDisponible()).toBe(0);
    })

    test("Un producto inactivo con stock 0 se activa cuando se aumenta su stock", () => {
        // Reducimos primero el stock porque, según nuestra regla de negocio, 
        // un producto no puede crearse con stock = 0.
        productoStock.reducirStock(productoStock.stockDisponible());
        expect(productoStock.estaActivo()).toBe(false);
        expect(productoStock.stockDisponible()).toBe(0);
        productoStock.aumentarStock(5);
        expect(productoStock.estaActivo()).toBe(true);
        expect(productoStock.stockDisponible()).toBe(5);
    })

});