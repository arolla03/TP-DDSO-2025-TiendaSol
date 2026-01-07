import {z} from "zod";
import mongoose from "mongoose";
import {TipoUsuario} from "../entities/domain/enums/TipoUsuario.js";
import {accesoARecursoAjeno} from "../errors/accesoARecursoAjeno.js";
import {ErrorUsuarioNoEncontrado} from "../errors/ErrorUsuarioNoEncontrado.js";


/**
 * @swagger
 * tags:
 *   name: Pedidos
 *   description: Endpoints relacionados con la gestión de pedidos
 */
export class PedidoController {
    constructor(pedidoService) {
        this.pedidoService = pedidoService;

        const ObjectIdSchema = z.string().refine(
            val => mongoose.Types.ObjectId.isValid(val),
            { message: "ID inválido" }
        );

        this.schemas = {
            findById: z.object({
                id: ObjectIdSchema,
            }),
            historialCambiosEstado: z.object({
                id: ObjectIdSchema,
            }),
            traerItemsDelPedido: z.object({
                id: ObjectIdSchema,
            }),
            crearPedido: z.object({
                moneda: z.enum(["PESO_ARG", "DOLAR_USA", "REAL"]),
                itemsPedidos: z.array(z.object({
                    productoId: ObjectIdSchema,
                    cantidad: z.number().positive(),
                    titulo: z.string().optional()
                })).min(1),
                direccionEntrega: z.object({
                    calle: z.string().min(1),
                    altura: z.string().min(1),
                    piso: z.string().optional(),
                    departamento: z.string().optional(),
                    ciudad: z.string().min(1),
                    provincia: z.string().min(1),
                    pais: z.string().min(1), 
                    codigoPostal: z.string().min(1),
                    lat: z.number().optional(),
                    lon: z.number().optional(),
                }),
            }),
            cancelarPedido: z.object({
                usuarioId: ObjectIdSchema,
            }),
            actualizarEstadoPedido: z.object({
                nuevoEstado: z.enum([
                    "PENDIENTE",
                    "CONFIRMADO",
                    "EN_PREPARACION",
                    "ENVIADO",
                    "ENTREGADO",
                    "CANCELADO"
                ]),
            }),
            marcarComoEnviado: z.object({
                vendedorId: ObjectIdSchema,
            }),
            myPedidos: z.object({
                estado: z.enum(["PENDIENTE", "CONFIRMADO", "EN_PREPARACION", "ENVIADO", "ENTREGADO", "CANCELADO"]).optional(),
            })
        };
    }

    //TODO: NO SE USAN LOS ESQUEMAS PARA VALIDAR LOS DATOS QUE VIENEN EN TODOS LOS METODOS

    /**
     * @swagger
     * /pedidos:
     *   get:
     *     summary: Lista todos los pedidos o los pagina
     *     description:
     *       Permite obtener todos los pedidos del sistema. Solo los **ADMIN** pueden acceder a este recurso.
     *     tags: [Pedidos]
     *     security:
     *       - bearerAuth: []
     *     x-roles-permitidos: [ADMIN]
     *     parameters:
     *       - in: query
     *         name: page
     *         schema:
     *           type: integer
     *           minimum: 1
     *         description: Número de página para la paginación.
     *       - in: query
     *         name: limit
     *         schema:
     *           type: integer
     *           minimum: 1
     *         description: Cantidad de resultados por página.
     *     responses:
     *       200:
     *         description: Lista de pedidos obtenida correctamente.
     *       204:
     *         description: No hay pedidos para mostrar.
     *       403:
     *         description: Acceso denegado. Solo administradores.
     *       500:
     *         description: Error interno del servidor.
     */
    async findByPage(req, res, next) {
        try {
            const numeroPagina = parseInt(req.query.page) || 1;
            const elementosPorPagina = parseInt(req.query.limit) || 10;

            const pedidos = await this.pedidoService.findByPage(numeroPagina, elementosPorPagina);
            if (pedidos.length === 0) {
                return res.status(204).send(); 
            }
            res.status(200).json(pedidos);
        } catch (error) {
            if (error instanceof z.ZodError) {
                return res.status(400).json({ errors: error.errors });
            }
            next(error);
        }
    }

    /**
     * @swagger
     * /pedidos:
     *   get:
     *     summary: Lista todos los pedidos o los pagina
     *     description:
     *       Permite obtener todos los pedidos del sistema. Solo los **ADMIN** pueden acceder a este recurso.
     *     tags: [Pedidos]
     *     security:
     *       - bearerAuth: []
     *     x-roles-permitidos: [ADMIN]
     *     parameters:
     *       - in: query
     *         name: page
     *         schema:
     *           type: integer
     *           minimum: 1
     *         description: Número de página para la paginación.
     *       - in: query
     *         name: limit
     *         schema:
     *           type: integer
     *           minimum: 1
     *         description: Cantidad de resultados por página.
     *     responses:
     *       200:
     *         description: Lista de pedidos obtenida correctamente.
     *       204:
     *         description: No hay pedidos para mostrar.
     *       403:
     *         description: Acceso denegado. Solo administradores.
     *       500:
     *         description: Error interno del servidor.
     */
    async findAll(req, res, next) {
        try {
            const pedidos = await this.pedidoService.findAll();
            if (pedidos.length === 0) {
                return res.status(204).send(); 
            }
            res.status(200).json(pedidos);
        } catch (error) {
            if (error instanceof z.ZodError) {
                return res.status(400).json({ errors: error.errors });
            }
            next(error);
        }
    }

    /**
     * @swagger
     * /pedidos/{id}:
     *   get:
     *     summary: Obtiene un pedido por su ID
     *     description:
     *       Retorna la información de un pedido específico.
     *       Pueden acceder **ADMIN, COMPRADOR y VENDEDOR**.
     *     tags: [Pedidos]
     *     security:
     *       - bearerAuth: []
     *     x-roles-permitidos: [ADMIN, COMPRADOR, VENDEDOR]
     *     parameters:
     *       - in: path
     *         name: id
     *         required: true
     *         schema:
     *           type: string
     *         description: ID del pedido (ObjectId de MongoDB).
     *     responses:
     *       200:
     *         description: Pedido obtenido correctamente.
     *       403:
     *         description: Acceso denegado.
     *       404:
     *         description: Pedido no encontrado.
     *       500:
     *         description: Error interno del servidor.
     */
    async findById(req, res, next) {
        try {
            const { id } = this.schemas.findById.parse(req.params);

            const pedido = await this.pedidoService.findById(id, req.user.id, req.user.tipo);

            res.status(200).json(pedido);
        } catch (error) {
            if (error instanceof accesoARecursoAjeno) {
                return res.status(403).json(error);
            }
            if (error instanceof z.ZodError) {
                return res.status(400).json({ errors: error.errors });
            }
            next(error);
        }
    }

    /**
     * @swagger
     * /pedidos/{id}/historial-estados:
     *   get:
     *     summary: Obtener historial de cambios de estado de un pedido
     *     description:
     *       Retorna el historial completo de cambios de estado para el pedido indicado. Pueden acceder **ADMIN** y **VENDEDOR**.
     *     tags: [Pedidos]
     *     security:
     *       - bearerAuth: []
     *     x-roles-permitidos: [ADMIN, VENDEDOR]
     *     parameters:
     *       - in: path
     *         name: id
     *         required: true
     *         schema:
     *           type: string
     *           example: "65215b0b8fca6e1bfc1e23a4"
     *         description: ID del pedido (ObjectId de MongoDB).
     *     responses:
     *       200:
     *         description: Historial de cambios de estado obtenido correctamente.
     *         content:
     *           application/json:
     *             schema:
     *               type: array
     *               items:
     *                 type: object
     *                 properties:
     *                   estadoAnterior:
     *                     type: string
     *                     description: Estado anterior del pedido.
     *                   estadoNuevo:
     *                     type: string
     *                     description: Estado nuevo del pedido.
     *                   fecha:
     *                     type: string
     *                     format: date-time
     *                     description: Fecha y hora del cambio.
     *                   realizadoPor:
     *                     type: string
     *                     description: ID del usuario que realizó el cambio.
     *       400:
     *         description: ID inválido.
     *       403:
     *         description: Acceso denegado. Solo ADMIN y VENDEDOR.
     *       404:
     *         description: Pedido no encontrado.
     *       500:
     *         description: Error interno del servidor.
     */
    async historialCambiosEstado(req, res, next) {
        try {
            const { id } = this.schemas.historialCambiosEstado.parse(req.params);

            const historialCambios = await this.pedidoService.historialCambiosEstado(id, req.user.id, req.user.tipo);

            res.status(200).json(historialCambios);
        } catch (error) {
            if (error instanceof accesoARecursoAjeno) {
                return res.status(403).json(error);
            }
            if (error instanceof z.ZodError) {
                return res.status(400).json({ errors: error.errors });
            }

            next(error);
        }
    }

    /**
     * @swagger
     * /pedidos/{id}/items:
     *   get:
     *     summary: Obtiene los ítems de un pedido
     *     description:
     *       Retorna la lista de productos asociados a un pedido. Accesible por **ADMIN, COMPRADOR y VENDEDOR**.
     *     tags: [Pedidos]
     *     security:
     *       - bearerAuth: []
     *     x-roles-permitidos: [ADMIN, COMPRADOR, VENDEDOR]
     *     parameters:
     *       - in: path
     *         name: id
     *         required: true
     *         schema:
     *           type: string
     *     responses:
     *       200:
     *         description: Ítems del pedido obtenidos correctamente.
     *       403:
     *         description: Acceso denegado.
     *       404:
     *         description: Pedido no encontrado.
     *       500:
     *         description: Error interno del servidor.
     */
    async traerItemsDelPedido(req, res, next) {
        try {
            const { id } = req.params;
            const itemsPedidos = await this.pedidoService.findByIDAndShowItems(id, req.user.id, req.user.tipo);
            res.status(200).json(itemsPedidos);
        } catch (error) {
            if (error instanceof accesoARecursoAjeno) {
                return res.status(403).json(error);
            }
            if (error instanceof z.ZodError) {
                return res.status(400).json({ errors: error.errors });
            }

            next(error);
        }
    }

    /**
     * @swagger
     * /pedidos:
     *   post:
     *     summary: Crea un nuevo pedido
     *     description:
     *       Permite a un comprador (o admin) generar un nuevo pedido con sus ítems y dirección de entrega. Accesible por **ADMIN y COMPRADOR**.
     *     tags: [Pedidos]
     *     security:
     *       - bearerAuth: []
     *     x-roles-permitidos: [ADMIN, COMPRADOR]
     *     requestBody:
     *       required: true
     *       content:
     *         application/json:
     *           schema:
     *             type: object
     *             required:
     *               - compradorId
     *               - moneda
     *               - itemsPedidos
     *               - direccionEntrega
     *             properties:
     *               compradorId:
     *                 type: string
     *               moneda:
     *                 type: string
     *                 enum: [PESO_ARG, DOLAR_USA, REAL]
     *               itemsPedidos:
     *                 type: array
     *                 items:
     *                   type: object
     *                   properties:
     *                     productoId:
     *                       type: string
     *                     cantidad:
     *                       type: number
     *               direccionEntrega:
     *                 type: object
     *                 properties:
     *                   calle:
     *                     type: string
     *                   altura:
     *                     type: string
     *                   ciudad:
     *                     type: string
     *                   provincia:
     *                     type: string
     *                   pais:
     *                     type: string
     *                   codigoPostal:
     *                     type: string
     *                   lat:
     *                     type: number
     *                   lon:
     *                     type: number
     *     responses:
     *       201:
     *         description: Pedido creado correctamente.
     *       400:
     *         description: Error de validación.
     *       403:
     *         description: Acceso denegado.
     *       500:
     *         description: Error interno del servidor.
     */
    async crearPedido(req, res, next) { 
        try {
            const body = req.validatedData;
            const nuevoPedido = await this.pedidoService.crearPedido(body, req.user.id, req.user.tipo);
            res.status(201).json(nuevoPedido);
        } catch (error) {
            if (error instanceof accesoARecursoAjeno) {
                return res.status(403).json(error);
            }
            if (error instanceof z.ZodError) {
                return res.status(400).json({ errors: error.errors });
            }
            next(error);
        }
    }

    /**
     * @swagger
     * /pedidos/{id}/cancelamiento:
     *   patch:
     *     summary: Cancela un pedido existente
     *     description:
     *       Permite cancelar un pedido existente. Accesible por **ADMIN, COMPRADOR y VENDEDOR**.
     *     tags: [Pedidos]
     *     security:
     *       - bearerAuth: []
     *     x-roles-permitidos: [ADMIN, COMPRADOR, VENDEDOR]
     *     parameters:
     *       - in: path
     *         name: id
     *         required: true
     *         schema:
     *           type: string
     *     responses:
     *       200:
     *         description: Pedido cancelado correctamente.
     *       403:
     *         description: Acceso denegado.
     *       404:
     *         description: Pedido no encontrado.
     *       500:
     *         description: Error interno del servidor.
     */
    async cancelarPedido(req, res, next) {
        try {
            const { id } = req.params;
            const pedidoCancelado = await this.pedidoService.cancelarPedido(id, req.user.id, req.user.tipo);
            res.status(200).json(pedidoCancelado);
        } catch (error) {
            if (error instanceof accesoARecursoAjeno) {
                return res.status(403).json(error);
            }
            if (error instanceof z.ZodError) {
                return res.status(400).json({ errors: error.errors });
            }
            next(error);
        }
    }

    /**
     * @swagger
     * /pedidos/usuario/{usuarioId}/historial:
     *   get:
     *     summary: Obtiene el historial de pedidos de un usuario
     *     description:
     *       Muestra todos los pedidos realizados por un usuario determinado. Accesible por **ADMIN y COMPRADOR**.
     *     tags: [Pedidos]
     *     security:
     *       - bearerAuth: []
     *     x-roles-permitidos: [ADMIN, COMPRADOR]
     *     parameters:
     *       - in: path
     *         name: usuarioId
     *         required: true
     *         schema:
     *           type: string
     *     responses:
     *       200:
     *         description: Historial obtenido correctamente.
     *       403:
     *         description: Acceso denegado.
     *       404:
     *         description: Usuario o pedidos no encontrados.
     *       500:
     *         description: Error interno del servidor.
     */
    async historialPedidosUsuario(req, res, next) {
        try {
            const { usuarioId } = req.params;
            const historialPedidos = await this.pedidoService.historialPedidosUsuario(usuarioId, req.user.id, req.user.tipo);
            res.status(200).json(historialPedidos);
        } catch (error) {
            if (error instanceof accesoARecursoAjeno) {
                return res.status(403).json(error);
            }
            if (error instanceof z.ZodError) {
                return res.status(400).json({ errors: error.errors });
            }
            next(error);
        }
    }

    /**
     * @swagger
     * /pedidos/{id}/estado:
     *   patch:
     *     summary: Actualiza el estado de un pedido
     *     description:
     *       Permite cambiar el estado de un pedido (por ejemplo: EN_PREPARACION, ENVIADO, ENTREGADO). Accesible por **ADMIN y VENDEDOR**.
     *     tags: [Pedidos]
     *     security:
     *       - bearerAuth: []
     *     x-roles-permitidos: [ADMIN, VENDEDOR]
     *     parameters:
     *       - in: path
     *         name: id
     *         required: true
     *         schema:
     *           type: string
     *     requestBody:
     *       required: true
     *       content:
     *         application/json:
     *           schema:
     *             type: object
     *             properties:
     *               nuevoEstado:
     *                 type: string
     *                 enum: [PENDIENTE, CONFIRMADO, EN_PREPARACION, ENVIADO, ENTREGADO, CANCELADO]
     *     responses:
     *       200:
     *         description: Estado del pedido actualizado correctamente.
     *       400:
     *         description: Datos inválidos.
     *       403:
     *         description: Acceso denegado.
     *       404:
     *         description: Pedido no encontrado.
     *       500:
     *         description: Error interno del servidor.
     */ //TODO: ESTE ESTA RARO MIRAR, TENIA LA MISMA DOCU DE OBTENER HISTORIAL DE ESTADOS
    async actualizarEstadoPedido(req, res, next) {
        try {
            const { id } = req.params;
            const { nuevoEstado } = req.validatedData;
            const pedidoActualizado = await this.pedidoService.actualizarEstadoPedido(id, nuevoEstado, req.user.id, req.user.tipo);
            res.status(200).json(pedidoActualizado);
        } catch (error) {
            if (error instanceof accesoARecursoAjeno) {
                return res.status(403).json(error);
            }
            if (error instanceof z.ZodError) {
                return res.status(400).json({ errors: error.errors });
            }
            next(error);
        }
    }


    /**
     * @swagger
     * /pedidos/{id}/enviar:
     *   patch:
     *     summary: Marca un pedido como enviado
     *     description:
     *       Permite al vendedor marcar un pedido como enviado. Accesible por **ADMIN y VENDEDOR**.
     *     tags: [Pedidos]
     *     security:
     *       - bearerAuth: []
     *     x-roles-permitidos: [ADMIN, VENDEDOR]
     *     parameters:
     *       - in: path
     *         name: id
     *         required: true
     *         schema:
     *           type: string
     *     responses:
     *       200:
     *         description: Pedido marcado como enviado correctamente.
     *       403:
     *         description: Acceso denegado.
     *       404:
     *         description: Pedido no encontrado.
     *       500:
     *         description: Error interno del servidor.
     */
    async marcarComoEnviado(req, res, next) {
        try {
            const { id } = req.params;
            const { vendedorId } = req.validatedData;

            const pedidoEnviado = await this.pedidoService.marcarComoEnviado(id, vendedorId, req.user.id, req.user.tipo);

            res.status(200).json(pedidoEnviado);
        } catch (error) {
            if (error instanceof accesoARecursoAjeno) {
                return res.status(403).json(error);
            }
            if (error instanceof z.ZodError) {
                return res.status(400).json({ errors: error.errors });
            }
            next(error);
        }
    }

    /**
     * @swagger
     * /pedidos/mis-pedidos:
     *   get:
     *     summary: Obtiene todos los pedidos del autenticado
     *     description: |
     *       Recupera una lista de pedidos asociados al que realiza la petición (identificado por su token JWT).
     *       Accesible **solo por VENDEDOR y COMPRADOR**.
     *       Permite filtrar por estado (PENDIENTE, CONFIRMADO, etc.).
     *     tags: [Pedidos, Vendedor, Comprador]
     *     security:
     *       - bearerAuth: []
     *     parameters:
     *       - in: query
     *         name: estado
     *         required: false
     *         schema:
     *           type: string
     *           enum: [PENDIENTE, CONFIRMADO, EN_PREPARACION, ENVIADO, ENTREGADO, CANCELADO]
     *         description: Filtra los pedidos por un estado específico.
     *     responses:
     *       200:
     *         description:
     *         content:
     *           application/json:
     *             schema:
     *               type: array
     *               items:
     *                 $ref: '#/components/schemas/Pedido'
     *       204:
     *         description: No se encontraron pedidos.
     *       400:
     *          description: Usuario solicitado no existe.
     *       401:
     *         description: No autenticado.
     *       403:
     *         description: Rol no autorizado para esta operación.
     *       500:
     *         description: Error interno del servidor.
     */
    async getMisPedidos(req, res, next) {
        try {

            const usuarioId = req.user.id;
            const rolUsuario = req.user.tipo;
            const { estado } = this.schemas.myPedidos.parse(req.query);

            let pedidos = null;

            if (rolUsuario === TipoUsuario.COMPRADOR) {

                pedidos = await this.pedidoService.findAllByComprador(usuarioId, estado);

            } else if (rolUsuario === TipoUsuario.VENDEDOR) {

                pedidos = await this.pedidoService.findAllByVendedor(usuarioId, estado);

            } else {
                return res.status(403).json({ message: "Rol no autorizado para esta operación." });
            }

            if (pedidos.length === 0) {
                return res.status(204).json({ message: "No se encontraron pedidos"});
            }

            res.status(200).json(pedidos);

        } catch (error) {
            if (error instanceof ErrorUsuarioNoEncontrado) {
                error.message = "Usuario solicitado no existe.";
                return res.status(400).json(error);
            }
            if (error instanceof z.ZodError) {
                return res.status(400).json({ errors: error.errors });
            }

            next(error);
        }
    }

}
