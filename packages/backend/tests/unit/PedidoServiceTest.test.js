import { Pedido } from "../../entities/domain/pedido/pedido.js";
import { EstadoPedido } from "../../entities/domain/enums/EstadoPedido.js";
import { PedidoService } from "../../services/pedidoService.js";
import { ErrorUsuarioNoEncontrado } from "../../errors/ErrorUsuarioNoEncontrado.js";
import { ErrorProductoNoDisponible } from "../../errors/productoSinStock.js";
import { ErrorProductoNoEncontrado } from "../../errors/productoNoEncontrado.js";
import { ItemPedido } from "../../entities/domain/pedido/itemPedido.js";
import {beforeEach, describe, expect, jest, test} from '@jest/globals';
import {TipoUsuario} from "../../entities/domain/enums/TipoUsuario.js";

describe('PedidoService', () => {
  let service;
  let mockPedidoRepository;
  let mockProductoRepository;
  let mockUsuarioRepository;
  let mockNotificacionService;

  beforeEach(() => {
    mockPedidoRepository = {
      findById: jest.fn(),
      findByComprador: jest.fn(),
      findByIdWithMethods: jest.fn(),
      save: jest.fn(),
      update: jest.fn(),
    };

    mockProductoRepository = {
      findById: jest.fn(),
      reducirStock: jest.fn(),
      aumentarStock: jest.fn(),
    };

    mockUsuarioRepository = {
      findById: jest.fn(),
    };

    mockNotificacionService = {
      crearNotificacion: jest.fn(),
      notificarPedidoCancelado: jest.fn(),
      notificarPedidoEnviado: jest.fn(),
    };

    service = new PedidoService(
      mockPedidoRepository,
      mockProductoRepository,
      mockUsuarioRepository,
      mockNotificacionService
    );

    jest.clearAllMocks();
  });

  const crearItemPedidoMock = (productoId, cantidad, precioUnitario) => {
    return {
      producto: productoId,
      cantidad: cantidad,
      precioUnitario: precioUnitario,
      subtotal: function() { return this.cantidad * this.precioUnitario; }
    };
  };

  test('findById devuelve un pedido si existe', async () => {
    const mockPedido = {
      _id: 'pedido1',
      comprador: 'comprador1',
      itemsPedidos: [crearItemPedidoMock('producto1', 1, 100)],
      total: 10000,
      moneda: 'PESO_ARG',
      direccionEntrega: { calle: 'Test', numero: '123', ciudad: 'Test', provincia: 'Test', codigoPostal: '1234' },
      estado: EstadoPedido.PENDIENTE,
      fechaCreacion: new Date(),
      historialEstados: []
    };

    mockPedidoRepository.findById.mockResolvedValue(mockPedido);

      const resultado = await service.findById('pedido1', mockPedido.comprador, TipoUsuario.COMPRADOR);

      expect(resultado.id).toEqual(mockPedido._id);
    expect(mockPedidoRepository.findById).toHaveBeenCalledWith('pedido1');
  });

  test('findById presenta un error si el pedido no existe', async () => {
    mockPedidoRepository.findById.mockResolvedValue(null);

    await expect(service.findById('pedido2')).rejects.toThrow('Pedido no encontrado');
  });

 test('crearPedido() crea pedido correctamente', async () => {
    const mockUsuario = { _id: 'comprador1' };

    const mockProducto = {
      _id: 'producto1',
      precio: 100,
      stock: 10,
      vendedor: 'vendedor1',
      estaDisponible: (cantidad) => cantidad <= 10
    };

    const mockVendedor = { _id: 'vendedor1', idioma: 'es' };

    const mockPedidoGuardado = {
      _id: 'pedido1',
      comprador: 'comprador1',
      itemsPedidos: [{
        producto: 'producto1',
        cantidad: 2,
        precioUnitario: 100,
        subtotal: function() { return this.precioUnitario * this.cantidad; }
      }],
      estado: EstadoPedido.PENDIENTE,
      historialEstados: [{
        estado: EstadoPedido.PENDIENTE,
        fecha: new Date(),
        usuario: 'comprador1',
        motivo: 'Pedido creado'
      }],
      total: 200,
      direccionEntrega: {
        calle: 'calle123',
        numero: '123',
        ciudad: 'ciudad prueba',
        provincia: 'prueba',
        codigoPostal: '1234'
      },
      moneda: 'PESO_ARG',
      fechaCreacion: new Date()
    };

    mockUsuarioRepository.findById
      .mockResolvedValueOnce(mockUsuario)
      .mockResolvedValueOnce(mockVendedor);

    mockProductoRepository.findById.mockResolvedValue(mockProducto);
    mockPedidoRepository.save.mockResolvedValue(mockPedidoGuardado);

    const dataPedido = {
      compradorId: 'comprador1',
      itemsPedidos: [
        { productoId: 'producto1', cantidad: 2 }
      ],
      direccionEntrega: {
        calle: 'Test',
        numero: '123',
        ciudad: 'Test',
        provincia: 'Test',
        codigoPostal: '1234'
      },
      moneda: 'PESO_ARG'
    };

    const resultado = await service.crearPedido(dataPedido);

    expect(resultado.id).toBe('pedido1');
    expect(resultado.itemsPedidos[0].subtotal).toBe(200);
    expect(mockPedidoRepository.save).toHaveBeenCalled();
    expect(mockProductoRepository.reducirStock).toHaveBeenCalledWith('producto1', 2);
  });

  test('crearPedido() presenta un error si no existe el usuario', async () => {
    mockUsuarioRepository.findById.mockResolvedValue(null);

    const dataPedido = {
      compradorId: 'comprador1',
      itemsPedidos: [{ productoId: 'producto1', cantidad: 2 }],
      direccionEntrega: { calle: 'Test', numero: '123', ciudad: 'Test', provincia: 'Test', codigoPostal: '1234' },
    };

    await expect(service.crearPedido(dataPedido)).rejects.toThrow(ErrorUsuarioNoEncontrado);
  });

  test('crearPedido() presenta error si no hay stock suficiente', async () => {
    const mockUsuario = { _id: 'comprador1' };
    const mockProducto = { _id: 'producto1', stock: 1, precio: 100, vendedor: 'vendedor1' };
    const dataPedido = {
      compradorId: 'comprador1',
      itemsPedidos: [{ productoId: 'producto1', cantidad: 2 }],
      direccionEntrega: { calle: 'Test', numero: '123', ciudad: 'Test', provincia: 'Test', codigoPostal: '1234' },
    };

    mockUsuarioRepository.findById.mockResolvedValue(mockUsuario);
    mockProductoRepository.findById.mockResolvedValue(mockProducto);

    await expect(service.crearPedido(dataPedido)).rejects.toThrow(ErrorProductoNoDisponible);
  });

  test('crearPedido() presenta error si no existe el producto', async () => {
    const mockUsuario = { _id: 'comprador1' };

    const dataPedido = {
      compradorId: 'comprador1',
      itemsPedidos: [{ productoId: 'producto1', cantidad: 2 }],
      direccionEntrega: { calle: 'Test', numero: '123', ciudad: 'Test', provincia: 'Test', codigoPostal: '1234' },
    };

    mockUsuarioRepository.findById.mockResolvedValue(mockUsuario);
    mockProductoRepository.findById.mockResolvedValue(null);

    await expect(service.crearPedido(dataPedido)).rejects.toThrow(ErrorProductoNoEncontrado);
  });
    test('cancelarPedido() cancela correctamente el pedido', async () => {
      const mockPedido = {
        _id: 'pedido1',
        comprador: 'comprador1',
        itemsPedidos: [crearItemPedidoMock('producto1', 2, 100)],
        direccionEntrega: { calle: 'Test', numero: '123', ciudad: 'Test', provincia: 'Test', codigoPostal: '1234' },
        moneda: 'PESO_ARG',
        estado: EstadoPedido.PENDIENTE,
        total: 200,
        fechaCreacion: new Date(),
        historialEstados: []
      };

      const mockProducto = { _id: 'producto1', vendedor: 'vendedor1' };
      const mockVendedor = { _id: 'vendedor1', idioma: 'es' };

      mockPedidoRepository.findByIdWithMethods.mockResolvedValue(mockPedido);
      mockProductoRepository.findById.mockResolvedValue(mockProducto);
      mockUsuarioRepository.findById.mockResolvedValue(mockVendedor);

      const pedidoCancelado = { ...mockPedido, estado: EstadoPedido.CANCELADO };
      mockPedidoRepository.update.mockResolvedValue(pedidoCancelado);

      const resultado = await service.cancelarPedido('pedido1');

      expect(resultado.estado).toBe(EstadoPedido.CANCELADO);
      expect(mockProductoRepository.aumentarStock).toHaveBeenCalledWith('producto1', 2);
      expect(mockPedidoRepository.update).toHaveBeenCalled();
  });

  test('cancelarPedido() presenta un error si ya esta cancelado', async () => {
      const mockPedido = {
        _id: 'pedido1',
        comprador: 'comprador1',
        itemsPedidos: [crearItemPedidoMock('producto1', 2, 100)],
        direccionEntrega: { calle: 'Test', numero: '123', ciudad: 'Test', provincia: 'Test', codigoPostal: '1234' },
        moneda: 'PESO_ARG',
        estado: EstadoPedido.CANCELADO,
        total: 200,
        fechaCreacion: new Date(),
        historialEstados: []
      };

      mockPedidoRepository.findByIdWithMethods.mockResolvedValue(mockPedido);

      await expect(service.cancelarPedido('pedido1'))
        .rejects.toThrow('El pedido ya fue cancelado previamente');
  });
  test('actualizarEstadoPedido() actualiza correctamente', async () => {
    const mockPedido = new Pedido({
      comprador: 'comprador1',
      itemsPedidos: [crearItemPedidoMock('producto1', 2, 100)],
      direccionEntrega: { calle: 'calle123', numero: '123', ciudad: 'ciudad random', provincia: 'provincia123', codigoPostal: '1234' },
      moneda: 'PESO_ARG'
    });
    mockPedido._id = 'pedido1';
    mockPedido.estado = EstadoPedido.PENDIENTE;

    mockPedidoRepository.findByIdWithMethods.mockResolvedValue(mockPedido);

    const pedidoActualizado = { ...mockPedido, estado: EstadoPedido.CONFIRMADO };
    mockPedidoRepository.update.mockResolvedValue(pedidoActualizado);

    const resultado = await service.actualizarEstadoPedido('pedido1', EstadoPedido.CONFIRMADO);

    expect(resultado.estado).toBe(EstadoPedido.CONFIRMADO);
    expect(mockPedidoRepository.update).toHaveBeenCalled();
  });

  test('actualizarEstadoPedido() no funciona si no existe un pedido', async () => {
    mockPedidoRepository.findByIdWithMethods.mockResolvedValue(null);

    await expect(service.actualizarEstadoPedido('pedido1', EstadoPedido.CONFIRMADO))
      .rejects.toThrow('Pedido no encontrado');
  });

  test('getAllByComprador() devuelve los pedidos del usuario', async () => {
    const mockUsuario = { _id: 'comprador1' , tipo: TipoUsuario.COMPRADOR};
    const mockPedidos = [{
      _id: 'pedido1',
      comprador: 'comprador1',
      itemsPedidos: [],
      historialEstados: [],
      direccionEntrega: { calle: 'Test', numero: '123', ciudad: 'Test', provincia: 'Test', codigoPostal: '1234' },
      estado: EstadoPedido.PENDIENTE,
      moneda: 'PESO_ARG',
      total: 0,
      fechaCreacion: new Date()
    }];

    mockUsuarioRepository.findById.mockResolvedValue(mockUsuario);
    mockPedidoRepository.findByComprador.mockResolvedValue(mockPedidos);

    const resultado = await service.findAllByComprador(mockUsuario._id, EstadoPedido.PENDIENTE);

    expect(resultado).toHaveLength(1);
    expect(mockPedidoRepository.findByComprador).toHaveBeenCalledWith('comprador1', EstadoPedido.PENDIENTE);
  });

  test('historialCambiosEstado() devuelve el historial de estados', async () => {
    const mockPedido = {
      historialEstados: [{
        estado: EstadoPedido.PENDIENTE,
        fecha: new Date(),
        usuario: 'comprador1',
        motivo: 'Pedido creado',
      }],
    };

    mockPedidoRepository.findById.mockResolvedValue(mockPedido);

    const resultado = await service.historialCambiosEstado('pedido1');

    expect(resultado).toHaveLength(1);
    expect(resultado[0].estado).toBe(EstadoPedido.PENDIENTE);
  });
  test('marcarComoEnviado() marca correctamente el pedido como enviado', async () => {
    const item = new ItemPedido('producto1', 2, 100);

    const mockPedido = {
        _id: 'pedido1',
        comprador: 'comprador1',
        itemsPedidos: [item],
        direccionEntrega: {
            calle: 'Test',
            numero: '123',
            ciudad: 'Test',
            provincia: 'Test',
            codigoPostal: '1234'
        },
        moneda: 'PESO_ARG',
        estado: EstadoPedido.EN_PREPARACION,
        total: 200,
        fechaCreacion: new Date(),
        historialEstados: []
    };

    const mockProducto = {
        _id: 'producto1',
        vendedor: 'vendedor1'
    };

    const mockComprador = {
        _id: 'comprador1',
        idioma: 'es'
    };

    mockPedidoRepository.findByIdWithMethods.mockResolvedValue(mockPedido);
    mockProductoRepository.findById.mockResolvedValue(mockProducto);
    mockUsuarioRepository.findById.mockResolvedValue(mockComprador);

    const pedidoEnviado = {
        ...mockPedido,
        estado: EstadoPedido.ENVIADO,
        itemsPedidos: mockPedido.itemsPedidos
    };
    mockPedidoRepository.update.mockResolvedValue(pedidoEnviado);

    const resultado = await service.marcarComoEnviado('pedido1', mockProducto.vendedor, mockProducto.vendedor, TipoUsuario.VENDEDOR );

    expect(resultado.estado).toBe(EstadoPedido.ENVIADO);
    expect(mockPedidoRepository.update).toHaveBeenCalled();
    expect(mockNotificacionService.crearNotificacion).toHaveBeenCalledWith(
        'comprador1',
        'pedido1',
        'es'
    );
});

test('marcarComoEnviado() presenta error si el vendedor no es el propietario', async () => {
    const item = new ItemPedido('producto1', 2, 100);

    const mockPedido = {
        _id: 'pedido1',
        comprador: 'comprador1',
        itemsPedidos: [item],
        direccionEntrega: {
            calle: 'Test',
            numero: '123',
            ciudad: 'Test',
            provincia: 'Test',
            codigoPostal: '1234'
        },
        moneda: 'PESO_ARG',
        estado: EstadoPedido.EN_PREPARACION,
        total: 200,
        fechaCreacion: new Date(),
        historialEstados: []
    };

    const mockProducto = {
        _id: 'producto1',
        vendedor: 'vendedor1'
    };

    mockPedidoRepository.findByIdWithMethods.mockResolvedValue(mockPedido);
    mockProductoRepository.findById.mockResolvedValue(mockProducto);

    await expect(service.marcarComoEnviado('pedido1', 'vendedor2'))
        .rejects.toThrow('No tienes permiso para marcar como enviado este pedido. Solo el vendedor puede hacerlo.');
});

test('marcarComoEnviado() presenta error si el pedido ya fue cancelado', async () => {
    const item = new ItemPedido('producto1', 2, 100);

    const mockPedido = {
        _id: 'pedido1',
        comprador: 'comprador1',
        itemsPedidos: [item],
        direccionEntrega: {
            calle: 'Test',
            numero: '123',
            ciudad: 'Test',
            provincia: 'Test',
            codigoPostal: '1234'
        },
        moneda: 'PESO_ARG',
        estado: EstadoPedido.CANCELADO,
        total: 200,
        fechaCreacion: new Date(),
        historialEstados: []
    };

    mockPedidoRepository.findByIdWithMethods.mockResolvedValue(mockPedido);

    await expect(service.marcarComoEnviado('pedido1', 'vendedor1', 'vendedor1', TipoUsuario.VENDEDOR))
        .rejects.toThrow('No se puede marcar como enviado un pedido cancelado');
});

test('marcarComoEnviado() presenta error si el pedido ya está enviado', async () => {
    const item = new ItemPedido('producto1', 2, 100);

    const mockPedido = {
        _id: 'pedido1',
        comprador: 'comprador1',
        itemsPedidos: [item],
        direccionEntrega: {
            calle: 'Test',
            numero: '123',
            ciudad: 'Test',
            provincia: 'Test',
            codigoPostal: '1234'
        },
        moneda: 'PESO_ARG',
        estado: EstadoPedido.ENVIADO,
        total: 200,
        fechaCreacion: new Date(),
        historialEstados: []
    };

    mockPedidoRepository.findByIdWithMethods.mockResolvedValue(mockPedido);

    await expect(service.marcarComoEnviado('pedido1', 'vendedor1', 'vendedor1', TipoUsuario.VENDEDOR))
        .rejects.toThrow('El pedido ya está marcado como enviado');
});
});