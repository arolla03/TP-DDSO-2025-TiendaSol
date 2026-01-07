import express from "express";
import { PedidoController } from "../controllers/pedidoController.js";
import { zodValidator } from "../middlewares/validador.js";
import {autenticarToken, verificarRol} from "../middlewares/jwtMiddleware.js";
import {TipoUsuario} from "../entities/domain/enums/TipoUsuario.js";

const router = express.Router();
const PathPedido = "/pedidos";

export default function PedidoRoutes(getController) {
    const controller = getController(PedidoController);

    // Conseguir todos los pedidos propios
    router.get(
        `${PathPedido}/mis-pedidos`,
        autenticarToken, verificarRol([TipoUsuario.VENDEDOR, TipoUsuario.COMPRADOR]),
        async (req, res, next) => {
            await controller.getMisPedidos(req, res, next);
        }
    );

    // Historial de pedidos de un usuario
    router.get(
        `${PathPedido}/usuario/:usuarioId/historial`,
        autenticarToken , verificarRol([TipoUsuario.ADMIN, TipoUsuario.COMPRADOR]),
        async (req, res, next) => {
            await controller.historialPedidosUsuario(req, res, next);
        }
    );

    // Historial de cambios de estado de un pedido
    router.get(
        `${PathPedido}/:id/historial-estados`,
        autenticarToken , verificarRol([TipoUsuario.ADMIN, TipoUsuario.VENDEDOR]),
        async (req, res, next) => {
            await controller.historialCambiosEstado(req, res, next);
        }
    );

    // Obtener items de un pedido
    router.get(
        `${PathPedido}/:id/items`,
        autenticarToken , verificarRol([TipoUsuario.ADMIN, TipoUsuario.COMPRADOR, TipoUsuario.VENDEDOR]),
        async (req, res, next) => {
            await controller.traerItemsDelPedido(req, res, next);
        }
    );

    // Marcar pedido como enviado (vendedor)
    router.patch(
        `${PathPedido}/:id/enviar`,
        autenticarToken , verificarRol([TipoUsuario.ADMIN, TipoUsuario.VENDEDOR]),
        zodValidator(controller.schemas.marcarComoEnviado, "body"),
        async (req, res, next) => {
            await controller.marcarComoEnviado(req, res, next);
        }
    );

    // Cancelar pedido
    router.patch(
        `${PathPedido}/:id/cancelamiento`,
        // zodValidator(controller.schemas.cancelarPedido, "body"),
        autenticarToken , verificarRol([TipoUsuario.ADMIN, TipoUsuario.COMPRADOR, TipoUsuario.VENDEDOR]),
        async (req, res, next) => {
            await controller.cancelarPedido(req, res, next);
        }
    );

    // Actualizar estado del pedido
    router.patch(
        `${PathPedido}/:id/estado`,
        zodValidator(controller.schemas.actualizarEstadoPedido, "body"),
        autenticarToken , verificarRol([TipoUsuario.ADMIN, TipoUsuario.VENDEDOR]),
        async (req, res, next) => {
            await controller.actualizarEstadoPedido(req, res, next);
        }
    );

    // Obtener pedido por ID
    router.get(
        `${PathPedido}/:id`,
        autenticarToken , verificarRol([TipoUsuario.ADMIN, TipoUsuario.COMPRADOR, TipoUsuario.VENDEDOR]),
        async (req, res, next) => {
            await controller.findById(req, res, next);
        }
    );

    // Listar todos los pedidos
    router.get(
        `${PathPedido}`,
        autenticarToken , verificarRol([TipoUsuario.ADMIN]),
        async (req, res, next) => {
            if (req.query.page || req.query.limit) {
                await controller.findByPage(req, res, next);
            } else {
                await controller.findAll(req, res, next);
            }
        }
    );

    // Crear nuevo pedido
    router.post(
        `${PathPedido}`,
        zodValidator(controller.schemas.crearPedido, "body"),
        autenticarToken , verificarRol([TipoUsuario.ADMIN, TipoUsuario.COMPRADOR]),
        async (req, res, next) => {
            await controller.crearPedido(req, res, next);
        }
    );

    return router;
}