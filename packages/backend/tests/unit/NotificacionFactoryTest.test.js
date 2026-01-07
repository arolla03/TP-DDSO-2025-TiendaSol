import { FactoryNotificacion } from "../../entities/domain/notificaciones/FactoryNotificacion.js";
import { Notificacion } from "../../entities/domain/notificaciones/Notificacion.js";
import {describe, beforeEach, expect, test} from "@jest/globals";

describe("FactoryNotificacion", () => {
    let factory;

    beforeEach(() => {
        factory = new FactoryNotificacion();
    });

    test("Crea notificacion con mensaje correcto segun estado PENDIENTE en español", () => {
        const pedido = { id: "123", comprador: "user1", estado: "PENDIENTE" };
        const notificacion = factory.crearSegunPedido(pedido);
        expect(notificacion).toBeInstanceOf(Notificacion);
        expect(notificacion.mensaje).toContain("El pedido está pendiente");
    });

    test("cambia idioma y devuelve mensaje en inglés", () => {
        factory.cambiarIdioma("INGLES");
        const pedido = { id: "123", comprador: "user1", estado: "COMPLETADO" };
        const notificacion = factory.crearSegunPedido(pedido);
        expect(notificacion.mensaje).toContain("The order has been completed");
    });

    test("mensaje por estado desconocido devuelve texto por defecto", () => {
        const pedido = { id: "123", comprador: "user1", estado: "OTRO" };
        const notificacion = factory.crearSegunPedido(pedido);
        expect(notificacion.mensaje).toContain("Estado desconocido.");
    });
});
