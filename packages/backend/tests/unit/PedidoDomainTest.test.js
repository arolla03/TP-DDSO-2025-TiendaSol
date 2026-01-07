import { expect, jest } from "@jest/globals";
import { Pedido } from "../../entities/domain/pedido/pedido.js";
import { EstadoPedido } from "../../entities/domain/enums/EstadoPedido.js";
import { Moneda } from "../../entities/domain/enums/Moneda.js";
import { CambioEstadoPedido } from "../../entities/domain/pedido/CambioEstadoPedido.js";


describe("Pedido - Entidad de Dominio", () => {
    let compradorMock;
    let itemMock1;
    let itemMock2;

    beforeEach(() => {
        jest.clearAllMocks();

        compradorMock = { id: "usuario1", nombre: "Juan" };

        itemMock1 = {
            subtotal: jest.fn().mockReturnValue(100),
            tieneStockValido: jest.fn().mockReturnValue(true)
        };

        itemMock2 = {
            subtotal: jest.fn().mockReturnValue(200),
            tieneStockValido: jest.fn().mockReturnValue(true)
        };

        // Reiniciar contador estático
        Pedido.ultimoId = 0;
    });

    test("el constructor debería crear un pedido con PESO_ARG como default, estado inicial PENDIENTE y un historial de estados con el evento de creación", () => {
        
        const pedido = new Pedido({
        comprador: compradorMock,
        itemsPedidos: [itemMock1],
        moneda: undefined,
        direccionEntrega: "Calle 123"
        });

        expect(pedido.id).toBe(1);
        expect(pedido.comprador).toBe(compradorMock);
        expect(pedido.itemsPedidos).toEqual([itemMock1]);
        expect(pedido.total).toBe(100);
        expect(pedido.moneda).toBe(Moneda.PESO_ARG);
        expect(pedido.direccionEntrega).toBe("Calle 123");
        expect(pedido.estado).toBe(EstadoPedido.PENDIENTE);
        expect(pedido.historialEstados).toHaveLength(1);

        const estadoInicial = pedido.historialEstados[0];
        expect(estadoInicial.estado).toBe(EstadoPedido.PENDIENTE);
        expect(estadoInicial.motivo).toBe("Pedido creado");
    });

    test("el constructor debería crear un pedido con la moneda especificada, estado inicial PENDIENTE y un historial de estados con el evento de creación", () => {
    
        const pedido = new Pedido({
        comprador: compradorMock,
        itemsPedidos: [itemMock1],
        moneda: Moneda.DOLAR_USA,
        direccionEntrega: "Calle 123"
         });

        
        expect(pedido.id).toBe(1);
        expect(pedido.comprador).toBe(compradorMock);
        expect(pedido.itemsPedidos).toEqual([itemMock1]);
        expect(pedido.total).toBe(100);
        expect(pedido.moneda).toBe(Moneda.DOLAR_USA);
        expect(pedido.direccionEntrega).toBe("Calle 123");
        expect(pedido.estado).toBe(EstadoPedido.PENDIENTE);
        expect(pedido.historialEstados).toHaveLength(1);
        
        const estadoInicial = pedido.historialEstados[0];
        expect(estadoInicial.estado).toBe(EstadoPedido.PENDIENTE);
        expect(estadoInicial.motivo).toBeDefined();
        expect(estadoInicial.motivo).toBe("Pedido creado");
    });

    test("calcularTotal debería sumar los subtotales de los items", () => {

        const pedido = new Pedido({
        comprador: compradorMock,
        itemsPedidos: [itemMock1, itemMock2],
        moneda: undefined,
        direccionEntrega: "Av. Siempre Viva"
        });

        const total = pedido.calcularTotal();

        expect(itemMock1.subtotal).toHaveBeenCalled();
        expect(itemMock2.subtotal).toHaveBeenCalled();
        expect(total).toBe(300);
        expect(pedido.total).toBe(300);
    });

    test("actualizarEstado debería cambiar el estado y agregar un registro al historial", () => {
        
        const pedido = new Pedido({
        comprador: compradorMock,
        itemsPedidos: [itemMock1],
        moneda: undefined,
        direccionEntrega: "Av. Siempre Viva"
        });
        pedido.actualizarEstado(EstadoPedido.ENVIADO, compradorMock, "Listo para enviar");

        expect(pedido.estado).toBe(EstadoPedido.ENVIADO);
        expect(pedido.historialEstados).toHaveLength(2);

        const ultimoCambio = pedido.historialEstados[1];
        expect(ultimoCambio.estado).toBe(EstadoPedido.ENVIADO);
        expect(ultimoCambio.motivo).toBe("Listo para enviar");
    });

    test("validarStock debería devolver true si todos los items tienen stock válido", () => {
        
        const pedido = new Pedido({
        comprador: compradorMock,
        itemsPedidos: [itemMock1, itemMock2],
        moneda: undefined,
        direccionEntrega: "Av. Siempre Viva"
        });
        const resultado = pedido.validarStock();

        expect(itemMock1.tieneStockValido).toHaveBeenCalled();
        expect(itemMock2.tieneStockValido).toHaveBeenCalled();
        expect(resultado).toBe(true);
    });

    test("validarStock debería devolver false si algún item no tiene stock válido", () => {
        itemMock2.tieneStockValido.mockReturnValue(false);
    
        const pedido = new Pedido({
            comprador: compradorMock,
            itemsPedidos: [itemMock1, itemMock2],
            moneda: undefined,
            direccionEntrega: "Av. Siempre Viva"
        });
    
        const resultado = pedido.validarStock();
    
        expect(resultado).toBe(false);
    });


    test("validarStock debería lanzar error si itemsPedidos no es un array", () => {

        const pedido = new Pedido({
            comprador: compradorMock,
            itemsPedidos: [itemMock1, itemMock2],
            moneda: undefined,
            direccionEntrega: "Av. Siempre Viva"
        });

        expect(() => new Pedido({
          comprador: compradorMock,
          itemsPedidos: "no-es-array",
          moneda: undefined,
          direccionEntrega: "Av. Siempre Viva"
        })).toThrow("itemsPedidos debe ser array");

    });
});