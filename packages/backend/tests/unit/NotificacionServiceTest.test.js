import {NotificacionService} from "../../services/notificacionService.js";
import {beforeEach, describe, expect, jest, test} from '@jest/globals';
import {Usuario} from "../../entities/domain/usuario.js";
import {TipoUsuario} from "../../entities/domain/enums/TipoUsuario.js";

describe("NotificacionService", () => {
    let service;

    const mockUsuarioRepository = {
        findById: jest.fn(),
        update: jest.fn(),
    };

    const mockUsuarioService = {
        findById: jest.fn(),
    };

    const mockPedidoRepository = {
        findById: jest.fn(),
    };

    beforeEach(() => {
        jest.clearAllMocks();

        service = new NotificacionService(mockUsuarioRepository);
        service.pedidoRepository = mockPedidoRepository;
        service.usuarioRepository = mockUsuarioRepository;
        service.usuarioService = mockUsuarioService;
        service.pedidoRepository = mockPedidoRepository;

    });

    test("findAllByUsuario devuelve todas las notificaciones", async () => {
        const usuarioId = "123";
        const usuarioTipo = TipoUsuario.COMPRADOR;
        const usuario = new Usuario("123", "juan", "123456789", "312", usuarioTipo, new Date());
        usuario.notificaciones = [
            {id: "n1", mensaje: "dala", leida: false},
            {id: "n2", mensaje: "lala", leida: true},
        ];

        mockUsuarioRepository.findById.mockResolvedValue(usuario);

        const resultado = await service.findAllByUsuario(usuarioId, "todas", usuarioId, usuarioTipo);

        expect(resultado).toHaveLength(2);
        expect(mockUsuarioRepository.findById).toHaveBeenCalledWith(usuarioId);
    });

    test("findAllByUsuario con leidas devuelve solo las leidas", async () => {
        const usuarioId = "123";
        const usuarioTipo = TipoUsuario.COMPRADOR;
        const usuario = new Usuario("123", "juan", "123456789", "312", usuarioTipo, new Date());
        usuario.notificaciones = [
            {id: "n1", mensaje: "dala", leida: false},
            {id: "n2", mensaje: "lala", leida: true},
        ];

        mockUsuarioRepository.findById.mockResolvedValue(usuario);

        const resultado = await service.findAllByUsuario(usuarioId, "leidas",usuarioId, usuarioTipo);

        expect(resultado).toHaveLength(1);
        expect(mockUsuarioRepository.findById).toHaveBeenCalledWith(usuarioId);
    });

    test("findAllByUsuario con noLeidas devuelve solo las no leidas", async () => {
        const usuarioId = "123";
        const usuarioTipo = TipoUsuario.COMPRADOR;
        const usuario = new Usuario("123", "juan", "123456789", "312", usuarioTipo, new Date());
        usuario.notificaciones = [
            {id: "n1", mensaje: "dala", leida: false},
            {id: "n2", mensaje: "lala", leida: true},
        ];

        mockUsuarioRepository.findById.mockResolvedValue(usuario);

        const resultado = await service.findAllByUsuario(usuarioId, "noLeidas",usuarioId, usuarioTipo);

        expect(resultado).toHaveLength(1);
        expect(mockUsuarioRepository.findById).toHaveBeenCalledWith(usuarioId);
    });

    test("cambiarEstado actualiza la notificación a leida", async () => {
        const usuarioId = "123";
        const usuarioTipo = TipoUsuario.COMPRADOR;

        const notificacion = { id: "n1", mensaje: "dala", leida: false };
        const usuario = new Usuario("123", "juan", "123456789", "312", usuarioTipo, new Date());
        usuario.notificaciones = [notificacion];
        usuario.save = jest.fn().mockResolvedValue(usuario);

        mockUsuarioRepository.findById.mockResolvedValue(usuario);
        const nuevoEstadoNotificacion = true;
        await service.cambiarEstado(usuarioId, "n1", nuevoEstadoNotificacion, usuarioId, usuarioTipo);

        expect(mockUsuarioRepository.findById).toHaveBeenCalledWith(usuarioId);
        expect(notificacion.leida).toBe(true); 
        expect(usuario.save).toHaveBeenCalled(); 
        expect(mockUsuarioRepository.update).not.toHaveBeenCalled(); 
    });

    test("borrarNotificacion elimina la notificación", async () => {
        const usuarioId = "123";
        const usuarioTipo = TipoUsuario.COMPRADOR;

        const notificacion = { id: "n1", mensaje: "dala", leida: false };
        const usuarioConNotif = new Usuario("123", "juan", "123456789", "312", usuarioTipo, new Date());
        usuarioConNotif.notificaciones = [notificacion];
        usuarioConNotif.save = jest.fn().mockResolvedValue(usuarioConNotif);

        mockUsuarioRepository.findById.mockResolvedValue(usuarioConNotif);
        await service.borrarNotificacion(usuarioId, "n1", usuarioId, usuarioTipo);

        expect(mockUsuarioRepository.findById).toHaveBeenCalledWith(usuarioId);
        expect(usuarioConNotif.notificaciones).toHaveLength(0);
        expect(usuarioConNotif.save).toHaveBeenCalled(); 
    });


    
});
