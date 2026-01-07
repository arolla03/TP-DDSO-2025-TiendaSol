import express from "express";
import { UsuarioController } from "../controllers/usuarioController.js";
import {TipoUsuario} from "../entities/domain/enums/TipoUsuario.js";
import {autenticarToken} from "../middlewares/jwtMiddleware.js";
import {verificarRol} from "../middlewares/jwtMiddleware.js";

const pathUsuario = "/usuarios";

export default function usuarioRoutes(getController) {
    const controller = getController(UsuarioController);
    const router = express.Router();

    // Obtener todos los usuarios
    router.get(pathUsuario, autenticarToken , verificarRol([TipoUsuario.ADMIN]),
        async (req, res, next) => {
        try {
            await controller.findAll(req, res, next);
        } catch (err) {
            next(err);
        }
    });

    // Obtener usuario por ID
    router.get(`${pathUsuario}/:id`,autenticarToken , verificarRol([TipoUsuario.ADMIN, TipoUsuario.COMPRADOR, TipoUsuario.VENDEDOR]),
        async (req, res, next) => {
        try {
            await controller.findById(req, res, next);
        } catch (err) {
            next(err);
        }
    });

    // Crear un nuevo usuario
    router.post(pathUsuario, async (req, res, next) => {
        try {
            await controller.crearUsuario(req, res, next);
        } catch (err) {
            next(err);
        }
    });

    // Borrar un usuario por ID
    router.delete(`${pathUsuario}/:id`, autenticarToken , verificarRol([TipoUsuario.ADMIN, TipoUsuario.COMPRADOR, TipoUsuario.VENDEDOR]),
        async (req, res, next) => {
        try {
            await controller.borrarUsuarioSegunId(req, res, next);
        } catch (err) {
            next(err);
        }
    });

    //Login
    router.post(`${pathUsuario}/login`, async (req, res, next) => {
        try {
            await controller.login(req, res, next);
        } catch (err) {
            next(err);
        }
    })

    //CambioPassword
    router.patch(`${pathUsuario}/cambio-password`, async (req, res, next) => {
        try {
            await controller.cambioContrasenia(req, res, next);
        } catch (err) {
            next(err);
        }
    })

    return router;
}
