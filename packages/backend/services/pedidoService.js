import {Pedido} from "../entities/domain/pedido/pedido.js";
import {ItemPedido} from "../entities/domain/pedido/itemPedido.js";
import {ErrorUsuarioNoEncontrado} from "../errors/ErrorUsuarioNoEncontrado.js";
import {ErrorProductoNoDisponible} from "../errors/productoSinStock.js";
import {ErrorProductoNoEncontrado} from "../errors/productoNoEncontrado.js";
import {ErrorPedidoVacio} from "../errors/PedidoVacio.js";
import {EstadoPedido} from "../entities/domain/enums/EstadoPedido.js";
import {PedidoDTO as pedidoDTO, PedidoDTO} from "../entities/domain/dto/pedidoDTO.js";
import {accesoARecursoAjeno} from "../errors/accesoARecursoAjeno.js";
import {TipoUsuario} from "../entities/domain/enums/TipoUsuario.js";


export class PedidoService {
    constructor(pedidoRepository, productoRepository, usuarioRepository, notificacionService) {
        this.pedidoRepository = pedidoRepository;
        this.productoRepository = productoRepository;
        this.usuarioRepository = usuarioRepository;
        this.notificacionService = notificacionService;
    }


    async findByPage(numeroPagina, elementosPorPagina, filtros) {
        const pedidos = await this.pedidoRepository.findByPage(numeroPagina, elementosPorPagina, filtros);
        return pedidos.map(pedido => PedidoDTO.from(pedido));
    }

    async findAll() {
        const pedidos = await this.pedidoRepository.findAll();
        return pedidos.map(pedido => PedidoDTO.from(pedido));
    }

    async findById(pedidoId, userId, userTipo) {
        const pedido = await this.pedidoRepository.findById(pedidoId);
        if (!pedido) {
            throw new Error("Pedido no encontrado");
        }


        if (userId !== pedido.comprador && userId !== pedido.itemsPedidos[0].vendedor
            && userTipo !== TipoUsuario.ADMIN) {
            throw new accesoARecursoAjeno("No tienes permiso para ver este pedido.");
        }

        return pedidoDTO.from(pedido);
    }

    async findByIDAndShowEstados(pedidoId) {
        const pedido = await this.pedidoRepository.findByIDAndShowEstados(pedidoId);
        if (!pedido) {
            throw new Error("Pedido no encontrado");
        }
        return pedido.historialEstados;
    }

    async findByIDAndShowItems(pedidoId, currentUserId, currentUserTipo,) {
        const pedido = await this.pedidoRepository.findByIDAndShowItems(pedidoId);

        if (currentUserId !== pedido.comprador && currentUserId !== pedido.itemsPedidos[0].vendedor
            && currentUserTipo !== TipoUsuario.ADMIN) {
            throw new accesoARecursoAjeno("No tienes permiso para ver este pedido.");
        }

        if (!pedido) {
            throw new Error("Pedido no encontrado");
        }
        return pedido.itemsPedidos;
    }

    //------------------------------------

    async crearPedido(data, currentUserId, currentUserTipo) {
        try {
            const { itemsPedidos, moneda, direccionEntrega } = data;
            const comprador = await this.usuarioRepository.findById(currentUserId);

            if (!comprador) {
                throw new ErrorUsuarioNoEncontrado(currentUserId);
            }
            if (!itemsPedidos || itemsPedidos.length === 0) {
                throw new ErrorPedidoVacio();
            }

            const { itemsValidados, vendedorId } = await this.validarYPrepararItems(itemsPedidos);

            await this.ejecutarReduccionStock(itemsValidados);

            const nuevoPedido = new Pedido({
                comprador: currentUserId,
                itemsPedidos: itemsValidados,
                moneda: moneda,
                direccionEntrega: direccionEntrega
            });

            const pedidoGuardado = await this.pedidoRepository.save(nuevoPedido);

            await this.enviarNotificacionVendedorYComprador(vendedorId, comprador, pedidoGuardado);

            return PedidoDTO.from(pedidoGuardado);

        } catch (error) {
            console.error('Error en crearPedido:', error.message);
            throw error;
        }
    }

    async validarYPrepararItems(itemsPedidos) {
        if (!itemsPedidos || itemsPedidos.length === 0) {
            throw new ErrorPedidoVacio();
        }

        const itemsValidados = [];
        let vendedorId = null;

        for (let i = 0; i < itemsPedidos.length; i++) {
            const item = itemsPedidos[i];

            const producto = await this.productoRepository.findById(item.productoId);

            if (!producto) {
                const nombreProducto = item.titulo || item.productoId;
                throw new ErrorProductoNoEncontrado(item.productoId, nombreProducto);
            }

            if (i === 0) {
                vendedorId = producto.vendedor.toString();
            } else {
                if (producto.vendedor.toString() !== vendedorId) {
                    throw new Error(
                        `Todos los productos de un envio deben ser del mismo vendedor. ` +
                        `Producto "${producto.titulo}" pertenece a un vendedor diferente.`
                    );
                }
            }

            const stockDisponible = producto.estaDisponible
                ? producto.estaDisponible(item.cantidad)
                : producto.stock >= item.cantidad;

            if (!stockDisponible) {
                throw new ErrorProductoNoDisponible( producto.titulo, producto.stock, item.cantidad);
            }

            const itemPedido = new ItemPedido(
                producto._id,
                item.cantidad,
                producto.precio
            );

            itemsValidados.push(itemPedido);
        }

        return { itemsValidados, vendedorId };
    }

    async ejecutarReduccionStock(itemsValidados) {
        try {
            const actualizacionesStock = itemsValidados.map(item =>
                this.productoRepository.reducirStock(item.producto, item.cantidad)
            );
            await Promise.all(actualizacionesStock);
        } catch (stockError) {
            throw new Error(`Error al actualizar el stock: ${stockError.message}`);
        }
    }

    async enviarNotificacionVendedorYComprador(vendedorId, comprador, pedidoGuardado) {

        try {
            const vendedor = await this.usuarioRepository.findById(vendedorId);

            if (!vendedor) {
                console.error('Vendedor no encontrado');
                return;
            }

            await this.notificacionService.crearNotificacionInterna(vendedor, pedidoGuardado);

            await this.notificacionService.crearNotificacionInterna(comprador, pedidoGuardado);

        } catch (notificacionError) {
            console.error("Error creando notificaciones:", notificacionError);
        }
    }

    //------------------------------------

    async cancelarPedido(pedidoId, currentUserId, currentUserTipo) {
        const pedido = await this.pedidoRepository.findByIdWithMethods(pedidoId);

        if (!pedido) {
            throw new Error("Pedido no encontrado.");
        }

        const vendedor = await this.productoRepository.findById(pedido.itemsPedidos[0].producto).then(producto => producto.vendedor);

        const esComprador = currentUserId.toString() === pedido.comprador.toString();
        const esVendedor = currentUserId.toString() === vendedor._id.toString();
        const esAdmin = currentUserTipo === TipoUsuario.ADMIN;

        if (!esComprador && !esVendedor && !esAdmin) {
            throw new accesoARecursoAjeno("No tienes permiso para cancelar este pedido. Solo el vendedor o el comprador pueden hacerlo.");
        }


        if (!pedido) {
            throw new Error("Pedido no encontrado.");
        }

        if (pedido.estado === EstadoPedido.CANCELADO) {
            throw new Error("El pedido ya fue cancelado previamente.");
        }

        if (pedido.estado === EstadoPedido.ENTREGADO) {
            throw new Error("No se puede cancelar un pedido que ya fue entregado.");
        }

        if (pedido.estado === EstadoPedido.ENVIADO) {
            throw new Error("No se puede cancelar un pedido que ya fue enviado.");
        }


        pedido.estado = EstadoPedido.CANCELADO;
        pedido.historialEstados.push({
            fecha: new Date(),
            estado: EstadoPedido.CANCELADO,
            usuario: pedido.comprador,
            motivo: "Pedido cancelado por el usuario"
        });

        const pedidoActualizado = await this.pedidoRepository.update(pedidoId, pedido);


        for (const item of pedido.itemsPedidos) {
            await this.productoRepository.aumentarStock(item.producto, item.cantidad);
        }


        const primerProducto = await this.productoRepository.findById(pedido.itemsPedidos[0].producto);
        const vendedorID = primerProducto.vendedor;

        if (esComprador) {
            try {
                const vendedor = await this.usuarioRepository.findById(vendedorID);
                const idioma = vendedor?.idioma || 'ES';

                await this.notificacionService.crearNotificacion(
                    vendedorID,
                    pedidoActualizado._id,
                    idioma
                );
            } catch (error) {
                console.error("La notificacion no fue creada", error)
            }
        } else if (esVendedor) {
            try {
                const comprador = await this.usuarioRepository.findByID(pedidoActualizado.comprador);
                const idioma = comprador?.idioma || 'ES';

                await this.notificacionService.crearNotificacion(
                    pedidoActualizado.comprador,
                    pedidoActualizado._id,
                    idioma
                );
            } catch (error) {
                console.error("La notificacion no fue creada", error)
            }

        }
        return PedidoDTO.from(pedidoActualizado);
    }

    async historialCambiosEstado(pedidoId, currentUserId, currentUserTipo) {
        const pedido = await this.pedidoRepository.findById(pedidoId);

        if (currentUserId !== pedido.comprador && currentUserId !== pedido.itemsPedidos[0].vendedor
            && currentUserTipo !== TipoUsuario.ADMIN) {
            throw new accesoARecursoAjeno("No tienes permiso para ver el historial de cambios de estado de este pedido. Solo los involucrados pueden verlo.");
        }

        if (!pedido) {
            throw new Error("Pedido no encontrado");
        }
        return pedido.historialEstados;
    }

    async historialPedidosUsuario(usuarioId, currentUserId, currentUserTipo) {

        if (currentUserId !== usuarioId && currentUserTipo !== TipoUsuario.ADMIN) {
            throw new accesoARecursoAjeno("No tienes permiso para ver el historial de cambios de este usuario.");
        }

        const usuario = await this.usuarioRepository.findById(usuarioId);
        if (!usuario) {
            throw new Error(`Usuario con ID ${usuarioId} no encontrado.`);
        }

        const pedidos = await this.pedidoRepository.findByComprador(usuarioId);
        return pedidos.map(pedido => PedidoDTO.from(pedido));
    }

    async actualizarEstadoPedido(pedidoId, nuevoEstado, currentUserId, currentUserTipo) {
        const pedido = await this.pedidoRepository.findByIdWithMethods(pedidoId);

        if (!pedido) {
            throw new Error("Pedido no encontrado");
        }

        const vendedor = await this.productoRepository.findById(pedido.itemsPedidos[0].producto).then(producto => producto.vendedor);

        const esVendedor = currentUserId.toString() === vendedor._id.toString();
        const esAdmin = currentUserTipo === TipoUsuario.ADMIN;

        const estadosValidos = Object.values(EstadoPedido);
        if (!estadosValidos.includes(nuevoEstado)) {
            throw new Error(`Estado inválido. Debe ser uno de: ${estadosValidos.join(', ')}`);
        }

        if (pedido.estado === EstadoPedido.CANCELADO) {
            throw new Error("No se puede cambiar el estado de un pedido cancelado.");
        }

        if (pedido.estado === EstadoPedido.ENTREGADO) {
            throw new Error("No se puede cambiar el estado de un pedido ya entregado.");
        }

        pedido.estado = nuevoEstado;
        pedido.historialEstados.push({
            fecha: new Date(),
            estado: nuevoEstado,
            usuario: currentUserId,
            motivo: `Cambio de estado a ${nuevoEstado}`
        });

        const pedidoActualizado = await this.pedidoRepository.update(pedidoId, pedido);

        try {
            const comprador = await this.usuarioRepository.findById(pedido.comprador);
            const idioma = comprador?.idioma || 'ESPAÑOL';

            await this.notificacionService.crearNotificacionInterna(
                comprador,
                pedidoActualizado
            );
            await this.notificacionService.crearNotificacionInterna(
                vendedor,
                pedidoActualizado
            );
        } catch (error) {
            console.error("Error al notificar cambio de estado:", error);
        }

        return PedidoDTO.from(pedidoActualizado);
    }

    async marcarComoEnviado(pedidoId, vendedorId, currentUserId, currentUserTipo) {

        if (currentUserId !== vendedorId && currentUserTipo !== TipoUsuario.ADMIN) {
            throw new accesoARecursoAjeno("No tienes permiso para marcar como enviado este pedido. Solo el vendedor puede hacerlo.");
        }

        const pedido = await this.pedidoRepository.findByIdWithMethods(pedidoId);
        if (!pedido) {
            throw new Error("Pedido no encontrado");
        }

        if (pedido.estado === EstadoPedido.CANCELADO) {
            throw new Error("No se puede marcar como enviado un pedido cancelado.");
        }

        if (pedido.estado === EstadoPedido.ENTREGADO) {
            throw new Error("El pedido ya fue entregado.");
        }

        if (pedido.estado === EstadoPedido.ENVIADO) {
            throw new Error("El pedido ya está marcado como enviado.");
        }

        if (pedido.itemsPedidos.length === 0) {
            throw new Error("El pedido no tiene items.");
        }

        const primerProducto = await this.productoRepository.findById(
            pedido.itemsPedidos[0].producto
        );

        if (!primerProducto) {
            throw new Error("Producto no encontrado.");
        }

        if (primerProducto.vendedor.toString() !== vendedorId.toString()) {
            throw new Error("No tienes permiso para modificar este pedido. Solo el vendedor puede marcarlo como enviado.");
        }


        pedido.estado = EstadoPedido.ENVIADO;
        pedido.historialEstados.push({
            fecha: new Date(),
            estado: EstadoPedido.ENVIADO,
            usuario: vendedorId,
            motivo: "Pedido marcado como enviado por el vendedor"
        });

        const pedidoActualizado = await this.pedidoRepository.update(pedidoId, pedido);


        try {
            const comprador = await this.usuarioRepository.findById(pedido.comprador);
            const idioma = comprador?.idioma || 'ES';

            await this.notificacionService.crearNotificacion(
                pedido.comprador,
                pedidoId,
                idioma
            );
        } catch (error) {
            console.error("Error al notificar al comprador sobre el envío:", error);
        }


        return PedidoDTO.from(pedidoActualizado);

    }

    async getVendedorByPedidoId(pedidoId) {

        const pedido = await this.pedidoRepository.findByIdWithMethods(pedidoId);
        if (!pedido) {
            throw new Error("Pedido no encontrado");
        }
        const producto = await this.productoRepository.findById(pedido.itemsPedidos[0].producto);
        if (!producto) {
            throw new Error("Producto no encontrado");
        }
        return producto.vendedor;
    }

    async findAllByComprador(compradorId, estado){
        const comprador = await this.usuarioRepository.findById(compradorId);

        if (!comprador) {
            throw new ErrorUsuarioNoEncontrado(compradorId);
        }
        if (comprador.tipo !== TipoUsuario.COMPRADOR) {
            throw new Error('El ID proporcionado no pertenece a un comprador.');
        }

        const pedidos = await this.pedidoRepository.findByComprador(compradorId, estado);
        return pedidos.map(pedido => PedidoDTO.from(pedido));

    }

    async findAllByVendedor(vendedorId, estado){

        const vendedor = await this.usuarioRepository.findById(vendedorId);

        if (!vendedor) {
            throw new ErrorUsuarioNoEncontrado(vendedorId);
        }
        if (vendedor.tipo !== TipoUsuario.VENDEDOR) {
            throw new Error('El ID proporcionado no pertenece a un vendedor.');
        }

        const productosDelVendedor = await this.productoRepository.findByVendedor(vendedorId);

        if (productosDelVendedor.length === 0) {
            return [];
        }

        const idsDeProductosDelVendedor = productosDelVendedor.map(p => p._id);

        const pedidos = await this.pedidoRepository.findAllByProductIds(
            idsDeProductosDelVendedor,
            estado
        );

        return pedidos.map(pedido => PedidoDTO.from(pedido));
    }

}
export const pedidoService = new PedidoService();
