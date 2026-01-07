import { usuarioService } from "./usuarioService.js";
import { usuarioRepository } from "../entities/repositories/usuarioRepository.js";
import { FactoryNotificacion } from "../entities/domain/notificaciones/FactoryNotificacion.js";
import { Notificacion } from "../entities/domain/notificaciones/Notificacion.js";
import { pedidoRepository} from "../entities/repositories/pedidoRepository.js";
import { NotificacionDTO } from "../entities/domain/dto/NotificacionDTO.js";
import { accesoARecursoAjeno } from "../errors/accesoARecursoAjeno.js";
import { TipoUsuario } from "../entities/domain/enums/TipoUsuario.js";
import {productoRepository} from "../entities/repositories/productoRepository.js";
import {ErrorUsuarioNoEncontrado} from "../errors/ErrorUsuarioNoEncontrado.js";

export class NotificacionService {

    constructor() {
        this.usuarioRepository = usuarioRepository;
        this.usuarioService = usuarioService;
        this.pedidoRepository = pedidoRepository;
        this.productoRepository = productoRepository

    }

    async findAllByUsuario(usuarioId, filtro = 'todas', currentUserId, userTipo) {

        if (currentUserId !== usuarioId && userTipo !== TipoUsuario.ADMIN) {
            throw new accesoARecursoAjeno();
        }

        if (filtro !== 'todas' && filtro !== 'leidas' && filtro !== 'noLeidas') throw new Error()

        const usuario = await this.usuarioRepository.findById(usuarioId);

        const notificacionesFiltradas = usuario.notificaciones.filter(n => {
            if (filtro === 'todas') return true;
            if (filtro === 'leidas') return n.leida;
            if (filtro === 'noLeidas') return !n.leida;
            return false;
        });

        return notificacionesFiltradas.map(n => NotificacionDTO.from(usuarioId, n));
    }

    async cambiarEstado(usuarioId, notificacionId,estado, currentUserId, userTipo) {

        if (currentUserId !== usuarioId && userTipo !== TipoUsuario.ADMIN) {
            throw new accesoARecursoAjeno();
        }

        const usuario = await this.usuarioRepository.findById(usuarioId);

        const notificacion = usuario.notificaciones.find(n => n.id === notificacionId);

        if (!notificacion) throw new Error();

        notificacion.leida = estado;
        const usuarioGuardado = await usuario.save();
       

        return new NotificacionDTO(usuarioId, notificacion);

    }   //TODO: ver tema del uso del middleware para los errores

    async marcarTodasComoLeidas(usuarioId, currentUserId, userTipo) {
        if (currentUserId !== usuarioId && userTipo !== TipoUsuario.ADMIN) {
            throw new accesoARecursoAjeno();
        }

        const usuario = await this.usuarioRepository.findById(usuarioId);
        if (!usuario) throw new ErrorUsuarioNoEncontrado(usuarioId);

        usuario.notificaciones.forEach((n) => {
            if (!n.leida) {
                n.leida=true;
            }
        });

        const usuarioGuardado = await usuario.save();

        return usuarioGuardado.notificaciones.map(n =>
            NotificacionDTO.from(usuarioId, n)
        );
    }


    async borrarNotificacion(usuarioId, notificacionId, currentUserId, userTipo) {

        if (currentUserId !== usuarioId && userTipo !== TipoUsuario.ADMIN) {
            throw new accesoARecursoAjeno();
        }

        const usuario = await this.usuarioRepository.findById(usuarioId);
        const notificacion = usuario.notificaciones.find(n => n.id === notificacionId);
        if (!notificacion) throw new Error();

        usuario.notificaciones = usuario.notificaciones.filter(n => n.id !== notificacionId);
        await this.usuarioRepository.update(usuarioId, usuario);
    }//TODO: PASARLE UN USUARIODTO AL UPDATE EN MARCARCOMOLEIDA Y BORRARNOTIFICACION



    async crearNotificacion(data, currentUserId, userTipo) {
        const { usuarioId, pedidoId} = data;

        if (userTipo !== TipoUsuario.ADMIN) {
            await this.verificarPermisosNotificacion(pedidoId, currentUserId);
        }

        const usuarioDestino = await this.usuarioRepository.findById(usuarioId);
        if (!usuarioDestino) {
            throw new ErrorUsuarioNoEncontrado(usuarioId);
        }

        const pedido = await this.pedidoRepository.findById(pedidoId);
        if (!pedido) {
            throw new Error(`No se pudo encontrar el pedido con ID ${pedidoId}`);
        }

        return this.crearNotificacionInterna(usuarioDestino, pedido);
    }

    async crearNotificacionInterna(usuarioDestino, pedido) {
        if (!usuarioDestino || !pedido) {
            throw new Error("Usuario o Pedido no pueden ser nulos al crear notificación.");
        }

        const factory = new FactoryNotificacion();
        const mensaje = factory.crearSegunPedido(pedido);

        const nuevaNotificacion = new Notificacion(usuarioDestino._id, mensaje);

        await this.usuarioRepository.agregarNotificacion(nuevaNotificacion);

        return NotificacionDTO.from(usuarioDestino._id, nuevaNotificacion);
    }



    async patchNotificacion(usuarioId, notificacionId, notificacionNueva, pedidoId, currentUserId, userTipo) {

        if (userTipo !== TipoUsuario.ADMIN){
            await this.verificarPermisosNotificacion(pedidoId, currentUserId, userTipo);
        }


        const usuarioDestino = await this.usuarioRepository.findById(usuarioId);
        const notificacion = usuarioDestino.notificaciones.find(n => n.id === notificacionId);
        if (!notificacion) throw new Error();

        notificacion.mensaje = notificacionNueva.mensaje;
        notificacion.leida = false;
        notificacion.fechaLectura = null;
        notificacion.fechaAlta = new Date();

        await this.usuarioRepository.update(usuarioId, usuarioDestino);

        return NotificacionDTO.from(usuarioId, notificacion);
    }

    async verificarPermisosNotificacion(pedidoId, currentUserId) {

        const pedido = await this.pedidoRepository.findById(pedidoId);
        if (!pedido) {
            throw new Error("Pedido no encontrado");
        }

        if (pedido.itemsPedidos.length === 0) {
            throw new Error("El pedido no tiene items");
        }

        const productoId = pedido.itemsPedidos[0].producto;
        const producto = await this.productoRepository.findById(productoId);
        if (!producto) {
            throw new Error("Producto no encontrado");
        }

        if (currentUserId !== producto.vendedor.toString()) {
            throw new accesoARecursoAjeno();
        }
    }

}

export const notificacionService = new NotificacionService();
