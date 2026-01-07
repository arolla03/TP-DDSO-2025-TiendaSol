import { notificacionService } from "../services/notificacionService.js";
import { z } from "zod";
import mongoose from "mongoose";
import {accesoARecursoAjeno} from "../errors/accesoARecursoAjeno.js";
import {TipoUsuario} from "../entities/domain/enums/TipoUsuario.js";
import { pedidoService } from "../services/pedidoService.js";

/**
 * @swagger
 * tags:
 *   name: Notificaciones
 *   description: Endpoints para gestionar notificaciones de usuario
 */

export class NotificacionController {
    constructor() {
        this.notificacionService = notificacionService;
        this.pedidoService = pedidoService;

        const ObjectIdSchema = z.string().refine(val => mongoose.Types.ObjectId.isValid(val), {
            message: "ID inválido",
        });

        this.schemas = {
            findAllByUsuario: z.object({
                usuarioId: ObjectIdSchema,
                filtro: z.enum(["todas", "leidas", "noLeidas"]).default("todas"),
            }),
            crearNotificacion: z.object({
                usuarioId: ObjectIdSchema,
                pedidoId: ObjectIdSchema,
                idioma: z.enum(["ESPAÑOL", "INGLES", "PORTUGUES"]),
            }),
            patchNotificacion: z.object({
                usuarioId: ObjectIdSchema,
                notificacionId: ObjectIdSchema,
                notificacionNueva: z.object({
                    mensaje: z.string(),
                }),
            }),
            cambiarEstado: z.object({
                usuarioId: ObjectIdSchema,
                notificacionId: ObjectIdSchema,
                leida: z.boolean(),
            }),
            borrarNotificacion: z.object({
                usuarioId: ObjectIdSchema,
                notificacionId: ObjectIdSchema,
            }),
        };
    }

    /**
     * @swagger
     * /notificaciones/{usuarioId}:
     *   get:
     *     summary: Obtener notificaciones de un usuario
     *     description:
     *       Retorna todas las notificaciones asociadas a un usuario, con opción de filtrar por estado (todas, leídas o no leídas).
     *       Accesible por **ADMIN**, **COMPRADOR** y **VENDEDOR**.
     *     tags: [Notificaciones]
     *     security:
     *       - bearerAuth: []
     *     x-roles-permitidos: [ADMIN, COMPRADOR, VENDEDOR]
     *     parameters:
     *       - in: path
     *         name: usuarioId
     *         required: true
     *         schema:
     *           type: string
     *           example: "65215b0b8fca6e1bfc1e23a4"
     *         description: ID del usuario
     *       - in: query
     *         name: filtro
     *         schema:
     *           type: string
     *           enum: [todas, leidas, noLeidas]
     *           default: todas
     *         description: Filtrar las notificaciones según su estado.
     *     responses:
     *       200:
     *         description: Lista de notificaciones obtenida correctamente.
     *       204:
     *         description: No hay notificaciones disponibles.
     *       400:
     *         description: Datos inválidos.
     *       403:
     *         description: Acceso denegado.
     *       500:
     *         description: Error interno del servidor.
     */
    async findAllByUsuario(req, res, next) {
        try {
            const data = this.schemas.findAllByUsuario.parse({ ...req.params, ...req.query });

            const notificaciones = await this.notificacionService.findAllByUsuario(data.usuarioId, data.filtro, req.user.id, req.user.tipo);
            if (notificaciones.length === 0) return res.status(204).send();
            return res.status(200).json(notificaciones);
        } catch (error) {
            if (error instanceof z.ZodError) return res.status(400).json({ errors: error.errors });
            if (error instanceof accesoARecursoAjeno) {
                return res.status(403).json(error);
            }
            next(error);
        }
    }

    /**
     * @swagger
     * /notificaciones:
     *   post:
     *     summary: Crear una nueva notificación
     *     description:
     *       Crea una nueva notificación asociada a un usuario y un pedido.
     *       No requiere autenticación explícita, ya que se usa internamente por otros servicios.
     *     tags: [Notificaciones]
     *     requestBody:
     *       required: true
     *       content:
     *         application/json:
     *           schema:
     *             type: object
     *             required: [usuarioId, pedidoId, idioma]
     *             properties:
     *               usuarioId:
     *                 type: string
     *                 example: "65215b0b8fca6e1bfc1e23a4"
     *               pedidoId:
     *                 type: string
     *                 example: "65215b0b8fca6e1bfc1e23a9"
     *               idioma:
     *                 type: string
     *                 enum: [ESPAÑOL, INGLES, PORTUGUES]
     *     responses:
     *       201:
     *         description: Notificación creada correctamente.
     *       400:
     *         description: Datos inválidos.
     *       403:
     *         description: Acceso denegado.
     *       500:
     *         description: Error interno del servidor.
     */
    async crearNotificacion(req, res, next) {
        try {
            const data = this.schemas.crearNotificacion.parse({ ...req.body });

            const notificacion = await this.notificacionService.crearNotificacion(
                data.usuarioId, 
                data.pedidoId, 
                data.idioma, 
                req.user.id, 
                req.user.tipo
            );
            return res.status(201).json(notificacion);
        } catch (error) {
            if (error instanceof z.ZodError) return res.status(400).json({ errors: error.errors });
            if (error instanceof accesoARecursoAjeno) {
                return res.status(403).json(error);
            }
            next(error);
        }
    }

    /**
     * @swagger
     * /notificaciones/{usuarioId}/{notificacionId}:
     *   patch:
     *     summary: Actualizar una notificación existente
     *     description:
     *       Permite modificar el contenido (mensaje) de una notificación existente.
     *       Accesible por **ADMIN** y **VENDEDOR**.
     *     tags: [Notificaciones]
     *     security:
     *       - bearerAuth: []
     *     x-roles-permitidos: [ADMIN, VENDEDOR]
     *     parameters:
     *       - in: path
     *         name: usuarioId
     *         required: true
     *         schema:
     *           type: string
     *       - in: path
     *         name: notificacionId
     *         required: true
     *         schema:
     *           type: string
     *     requestBody:
     *       required: true
     *       content:
     *         application/json:
     *           schema:
     *             type: object
     *             required: [mensaje]
     *             properties:
     *               mensaje:
     *                 type: string
     *                 example: "Su pedido ha cambiado de estado a Enviado."
     *     responses:
     *       200:
     *         description: Notificación actualizada correctamente.
     *       400:
     *         description: Datos inválidos.
     *       403:
     *         description: Acceso denegado.
     *       404:
     *         description: Notificación no encontrada.
     *       500:
     *         description: Error interno del servidor.
     */
    async patchNotificacion(req, res, next) {
        try {
            console.log("Controller antes de parse");
            const data = this.schemas.patchNotificacion.parse({ ...req.body, ...req.params });
            console.log("Controller después de parse");
            await this.notificacionService.patchNotificacion(
                data.usuarioId, 
                data.notificacionId, 
                data.notificacionNueva, 
                data.pedidoId, 
                req.user.id, 
                req.user.tipo
            );
            return res.status(200).send();
        } catch (error) {
            if (error instanceof z.ZodError) return res.status(400).json({ errors: error.errors });
            if (error instanceof accesoARecursoAjeno) {
                return res.status(403).json(error);
            }
            next(error);
        }
    }

    /**
     * @swagger
     * /notificaciones/{usuarioId}/{notificacionId}/cambiarEstado:
     *   patch:
     *     summary: Cambia el estado de una notificación (leída/no leída)
     *     description:
     *       Cambia el estado de una notificación específica (leída/no leída).
     *       Accesible por **ADMIN**, **COMPRADOR** y **VENDEDOR**.
     *     tags: [Notificaciones]
     *     security:
     *       - bearerAuth: []
     *     x-roles-permitidos: [ADMIN, COMPRADOR, VENDEDOR]
     *     parameters:
     *       - in: path
     *         name: usuarioId
     *         required: true
     *         schema:
     *           type: string
     *       - in: path
     *         name: notificacionId
     *         required: true
     *         schema:
     *           type: string
     *     responses:
     *       200:
     *         description: Notificación marcada como leída correctamente.
     *       400:
     *         description: Datos inválidos.
     *       403:
     *         description: Acceso denegado.
     *       404:
     *         description: Notificación no encontrada.
     *       500:
     *         description: Error interno del servidor.
     */
    async cambiarEstado(req, res, next) {
        try {
            console.log("HHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHH");
            const data = this.schemas.cambiarEstado.parse({ ...req.params, ...req.body });
            // --- INICIO DE DEBUG ---
            console.log("--- DEBUG /marcar-como-leida ---");
            console.log("ID de URL (usuarioId):", data.usuarioId);
            console.log("ID de Token (currentUserId):", req.user.id);
            console.log("Tipo de Usuario (userTipo):", req.user.tipo);
            console.log("¿IDs coinciden?", data.usuarioId === req.user.id);
            // --- FIN DE DEBUG ---
            const notificacion = await this.notificacionService.cambiarEstado(
                data.usuarioId, 
                data.notificacionId, 
                data.leida,
                req.user.id, 
                req.user.tipo
            );
            return res.status(200).json(notificacion);
        } catch (error) {
            if (error instanceof z.ZodError) return res.status(400).json({ errors: error.errors });
            if (error instanceof accesoARecursoAjeno) {
                return res.status(403).json(error);
            }
            next(error);
        }
    }

    /**
     * @swagger
     * /notificaciones/{usuarioId}/marcar-todas-leidas:
     *   patch:
     *     summary: Marcar todas las notificaciones de un usuario como leídas
     *     description:
     *       Marca como leídas **todas** las notificaciones pertenecientes al usuario especificado.
     *       Accesible por **ADMIN**, **COMPRADOR** y **VENDEDOR**.
     *     tags: [Notificaciones]
     *     security:
     *       - bearerAuth: []
     *     x-roles-permitidos: [ADMIN, COMPRADOR, VENDEDOR]
     *     parameters:
     *       - in: path
     *         name: usuarioId
     *         required: true
     *         schema:
     *           type: string
     *           example: "65215b0b8fca6e1bfc1e23a4"
     *         description: ID del usuario dueño de las notificaciones a actualizar.
     *     responses:
     *       200:
     *         description: Notificaciones marcadas como leídas correctamente.
     *         content:
     *           application/json:
     *             schema:
     *               type: object
     *               properties:
     *                 totalActualizadas:
     *                   type: number
     *                   example: 5
     *                 message:
     *                   type: string
     *                   example: "Todas las notificaciones fueron marcadas como leídas."
     *       400:
     *         description: Datos inválidos.
     *       403:
     *         description: Acceso denegado. El usuario actual no tiene permisos o intenta operar sobre recursos ajenos.
     *       404:
     *         description: No se encontraron notificaciones para actualizar.
     *       500:
     *         description: Error interno del servidor.
     */

    async marcarTodasComoLeidas(req, res, next) {
        try {
            const { usuarioId } = req.params;
            const { id: currentUserId, tipo: userTipo } = req.user;

       
            const result = await this.notificacionService.marcarTodasComoLeidas(
                usuarioId,
                currentUserId,
                userTipo
            );

            res.status(200).json(result);
        } catch (err) {
            next(err);
        }
    }


    /**
     * @swagger
     * /notificaciones/{usuarioId}/{notificacionId}:
     *   delete:
     *     summary: Eliminar una notificación
     *     description:
     *       Permite eliminar una notificación específica.
     *       Accesible solo por **ADMIN**.
     *     tags: [Notificaciones]
     *     security:
     *       - bearerAuth: []
     *     x-roles-permitidos: [ADMIN]
     *     parameters:
     *       - in: path
     *         name: usuarioId
     *         required: true
     *         schema:
     *           type: string
     *       - in: path
     *         name: notificacionId
     *         required: true
     *         schema:
     *           type: string
     *     responses:
     *       200:
     *         description: Notificación eliminada correctamente.
     *       400:
     *         description: Datos inválidos.
     *       403:
     *         description: Acceso denegado.
     *       404:
     *         description: Notificación no encontrada.
     *       500:
     *         description: Error interno del servidor.
     */
    async borrarNotificacion(req, res, next) {
        try {
            const data = this.schemas.borrarNotificacion.parse({ ...req.params });

            await this.notificacionService.borrarNotificacion(
                data.usuarioId, 
                data.notificacionId, 
                req.user.id, 
                req.user.tipo
            );
            return res.status(200).json({ message: "Notificación eliminada" });
        } catch (error) {
            if (error instanceof z.ZodError) return res.status(400).json({ errors: error.errors });
            if (error instanceof accesoARecursoAjeno) {
                return res.status(403).json(error);
            }
            next(error);
        }
    }
}
