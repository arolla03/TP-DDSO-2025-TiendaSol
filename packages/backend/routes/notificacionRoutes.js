import express from "express";
import { NotificacionController } from "../controllers/notificacionController.js";
import {autenticarToken, verificarRol} from "../middlewares/jwtMiddleware.js";
import {TipoUsuario} from "../entities/domain/enums/TipoUsuario.js";

const router = express.Router();
const pathNotificacion = "/notificaciones";

export default function notificacionRoutes(getController) {
    const controller = getController(NotificacionController);


    router.patch(
        `${pathNotificacion}/:usuarioId/marcar-todas-leidas`,
        autenticarToken,
        verificarRol([TipoUsuario.ADMIN, TipoUsuario.COMPRADOR, TipoUsuario.VENDEDOR]),
        async (req, res, next) => {
            try {
                await controller.marcarTodasComoLeidas(req, res, next);
            } catch (err) {
                next(err);
            }
        }
    );

    router.patch(`${pathNotificacion}/:usuarioId/:notificacionId/cambiar-estado`, autenticarToken, verificarRol([TipoUsuario.ADMIN, TipoUsuario.COMPRADOR, TipoUsuario.VENDEDOR]),
        async (req, res, next) => {
            console.log("patch 1");
            try {
                await controller.cambiarEstado(req, res, next);
            } catch (err) {
                next(err);
            }
        });


    router.get(`${pathNotificacion}/:usuarioId`, autenticarToken , verificarRol([TipoUsuario.ADMIN, TipoUsuario.COMPRADOR, TipoUsuario.VENDEDOR]),
        async (req, res, next) => {
        try {
            await controller.findAllByUsuario(req, res, next);
        } catch (err) {
            next(err);
        }
    });

    router.post(`${pathNotificacion}`, autenticarToken, verificarRol([TipoUsuario.ADMIN, TipoUsuario.COMPRADOR, TipoUsuario.VENDEDOR]),
        async (req, res, next) => {
        try {
            await controller.crearNotificacion(req, res, next);
        } catch (err) {
            next(err);
        }
    });



    router.patch(`${pathNotificacion}/:usuarioId/:notificacionId`, autenticarToken , verificarRol([TipoUsuario.ADMIN, TipoUsuario.VENDEDOR]),
        async (req, res, next) => {
        try {
            await controller.patchNotificacion(req, res, next);
        } catch (err) {
            next(err);
        }
    });

   

    


    router.delete(`${pathNotificacion}/:usuarioId/:notificacionId`, autenticarToken , verificarRol([TipoUsuario.ADMIN]),
        async (req, res, next) => {
        try {
            await controller.borrarNotificacion(req, res, next);
        } catch (err) {
            next(err);
        }
    });

    return router;
}
