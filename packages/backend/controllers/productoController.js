import mongoose from "mongoose";
import { productoInputSchema } from "../schemas/productos/productoSchema.js"
import { ObjectIdSchema } from "../schemas/productos/productoSchema.js"
import { validateId } from "../middlewares/validateId.js";
import { campoNoValidoError } from "../errors/campoNoValidoError.js"
import {z} from "zod";
import {TipoUsuario} from "../entities/domain/enums/TipoUsuario.js";
import {accesoARecursoAjeno} from "../errors/accesoARecursoAjeno.js";
import {cantidadInvalidaError} from "../errors/cantidadInvalidaError.js";
import {ErrorProductoNoDisponible} from "../errors/productoSinStock.js";
export class ProductoController {

    constructor(productoService) {
        this.productoService = productoService;

    }

    /**
     * @swagger
     * /productos:
     *   get:
     *     summary: Obtiene una lista de productos con filtros y ordenamiento.
     *     tags: [Productos]
     *     security:
     *       - bearerAuth: []
     *     description: Solo accesible por **ADMIN**, **COMPRADOR** o **VENDEDOR**.
     *     parameters:
     *       - in: query
     *         name: page
     *         schema:
     *           type: integer
     *           default: 1
     *         description: Número de página.
     *       - in: query
     *         name: limit
     *         schema:
     *           type: integer
     *           default: 10
     *         description: Cantidad de resultados por página.
     *       - in: query
     *         name: nombreProducto
     *         schema:
     *           type: string
     *         description: Filtra productos por nombre parcial.
     *       - in: query
     *         name: descripcion
     *         schema:
     *           type: string
     *         description: Filtra productos por descripción parcial.
     *       - in: query
     *         name: categoria
     *         schema:
     *           type: string
     *         description: Filtra productos por categoría.
     *       - in: query
     *         name: vendedor
     *         schema:
     *           type: string
     *         description: Filtra productos por ID de vendedor.
     *       - in: query
     *         name: minPrice
     *         schema:
     *           type: number
     *         description: Precio mínimo.
     *       - in: query
     *         name: maxPrice
     *         schema:
     *           type: number
     *         description: Precio máximo.
     *       - in: query
     *         name: sort
     *         schema:
     *           type: string
     *           enum: [precioAsc, precioDesc, nombre, masVendido]
     *         description: Ordenamiento de los resultados.
     *     responses:
     *       200:
     *         description: Lista paginada de productos.
     *       204:
     *         description: No se encontraron productos.
     *       401:
     *         description: Token faltante o inválido.
     *       403:
     *         description: Rol sin permisos.
     *       500:
     *         description: Error del servidor.
     */

    async findAll(req, res, next) {
        try {
            const {page = 1, limit = 10} = req.query
            const {ordenarPor = 'precio', ordenamiento = 'asc'} = req.query;
            const filtros = {};
            if (req.query.nombreVendedor) filtros.nombreVendedor = {$regex: req.query.nombreVendedor, $options: "i"};
            // regex -> para que me permita encontrar casos en los que se le pasa parte del nombre
            if (req.query.nombreProducto) filtros.titulo = {$regex: req.query.nombreProducto, $options: "i"};

            if (req.query.vendedor) filtros.vendedor = req.query.vendedor;
            
            if (req.query.categoria) {
                filtros["categorias.nombre"] = {$regex: req.query.categoria, $options: "i"};
            }
            if (req.query.descripcion) {
                filtros.descripcion = {$regex: req.query.descripcion, $options: "i"};
            }

            let min, max;
            if (req.query.minPrice) {
                min = Number(req.query.minPrice.replace(/"/g, ''));
                if (!isNaN(min)) filtros.precio = {...filtros.precio, $gte: min};
            }

            if (req.query.maxPrice) {
                max = Number(req.query.maxPrice.replace(/"/g, ''));
                if (!isNaN(max)) filtros.precio = {...filtros.precio, $lte: max};
            }

            if (req.query.moneda) filtros.moneda = req.query.moneda;

            const productosPaginados = await this.productoService.findAll(
                page,
                limit,
                filtros,
                ordenarPor,
                ordenamiento
            );

            if (productosPaginados.data.length === 0) {
                return res.status(204).json({message: "No se encontraron productos."});
            }
            res.status(200).json(productosPaginados);
        } catch (err) {
            next(err);
        }
    }


    // Preguntar si está bien buscar un producto en específico con filtros
    /**
     * @swagger
     * /productos/{id}:
     *   get:
     *     summary: Obtiene un producto por su ID.
     *     tags: [Productos]
     *     security:
     *       - bearerAuth: []
     *     description: Solo accesible por **ADMIN**, **COMPRADOR** o **VENDEDOR**.
     *     parameters:
     *       - in: path
     *         name: id
     *         required: true
     *         schema:
     *           type: string
     *         description: ID del producto (ObjectId de MongoDB).
     *     responses:
     *       200:
     *         description: Producto encontrado.
     *       400:
     *         description: ID inválido.
     *       404:
     *         description: Producto no encontrado.
     *       401:
     *         description: Token faltante o inválido.
     *       403:
     *         description: Rol sin permisos.
     */
    async findById(req, res, next) {
        const resultId = validateId(req.params.id);

        if (resultId.error) {
            return res.status(400).json(resultId.error.issues);
        }
        const producto = await this.productoService.findById(resultId);

        res.status(200).json(producto);
    }

    /**
     * @swagger
     * /productos/{id}:
     *   delete:
     *     summary: Elimina un producto existente.
     *     tags: [Productos]
     *     security:
     *       - bearerAuth: []
     *     description: Solo accesible por **ADMIN** o **VENDEDOR**.
     *     parameters:
     *       - in: path
     *         name: id
     *         required: true
     *         schema:
     *           type: string
     *         description: ID del producto a eliminar.
     *     responses:
     *       200:
     *         description: Producto eliminado correctamente.
     *       400:
     *         description: ID inválido o no proporcionado.
     *       403:
     *         description: No autorizado para eliminar este producto.
     *       404:
     *         description: Producto no encontrado.
     *       401:
     *         description: Token faltante o inválido.
     *       500:
     *         description: Error del servidor.
     */

    async delete(req, res, next) {
        try {
            const resultId = validateId(req.params.id);

            const productoEliminado = await this.productoService.delete(resultId, req.user.id, req.user.tipo);
            res.status(200).json(productoEliminado);
        } catch (err) {
            if (err instanceof accesoARecursoAjeno) {
                return res.status(403).json(err);
            }
            next(err);
        }
    }

    /**
     * @swagger
     * /productos:
     *   post:
     *     summary: Crea un nuevo producto.
     *     tags: [Productos]
     *     security:
     *       - bearerAuth: []
     *     description: Solo accesible por **ADMIN** o **VENDEDOR**.
     *     requestBody:
     *       required: true
     *       content:
     *         application/json:
     *           schema:
     *             type: object
     *             required:
     *               - título
     *               - descripcion
     *               - precio
     *               - nombreVendedor
     *             properties:
     *               título:
     *                 type: string
     *               descripcion:
     *                 type: string
     *               precio:
     *                 type: number
     *               nombreVendedor:
     *                 type: string
     *     responses:
     *       201:
     *         description: Producto creado correctamente.
     *       400:
     *         description: Datos inválidos o error de validación.
     *       401:
     *         description: Token faltante o inválido.
     *       403:
     *         description: Rol sin permisos.
     *       500:
     *         description: Error interno del servidor.
     */

    async create(req, res, next) {
    try {
    
        const parsedData = productoInputSchema.parse(req.body);

        let fotosUrls = [];
        if (req.files) {
            fotosUrls = req.files.map(file => {
                return `/${file.path}`.replace(/\\/g, '/');
            });
        }

        const datosDelProducto = {
            ...parsedData,
            vendedor: req.user.id,
            fotos: fotosUrls
        };


        const productoNuevo = await this.productoService.crear(
            datosDelProducto, 
            req.user.id,
            req.user.tipo
        );

        res.status(201).json(productoNuevo);
    } catch (error) {
        console.error('Error en create:', error);
        if (error instanceof z.ZodError) {
            return res.status(400).json({ mensaje: "No se pudo crear el producto, revisa los campos." });
        }
        if (error instanceof accesoARecursoAjeno) {
            return res.status(403).json(error);
        }
        next(error);
    }
}

    /**
     * @swagger
     * /productos/{id}:
     *   put:
     *     summary: Actualiza completamente un producto existente.
     *     tags: [Productos]
     *     security:
     *       - bearerAuth: []
     *     description: Solo accesible por **ADMIN** o **VENDEDOR**.
     *     parameters:
     *       - in: path
     *         name: id
     *         required: true
     *         schema:
     *           type: string
     *         description: ID del producto a actualizar.
     *     requestBody:
     *       required: true
     *       content:
     *         application/json:
     *           schema:
     *             $ref: '#/components/schemas/Producto'
     *     responses:
     *       200:
     *         description: Producto modificado correctamente.
     *       400:
     *         description: Datos inválidos.
     *       401:
     *         description: Token faltante o inválido.
     *       403:
     *         description: Rol sin permisos.
     *       404:
     *         description: Producto no encontrado.
     */

    async update(req, res, next) {
        try {
            const resultId = validateId(req.params.id);

            const parsedData = productoInputSchema.parse(req.body);

            let fotosUrls = [];
            if (req.files) {
                fotosUrls = req.files.map(file => {
                    return `/${file.path}`.replace(/\\/g, '/');
                });
            }

            const datosDelProducto = {
                ...parsedData,
                fotos: fotosUrls
            };

            const productoModificado = await this.productoService.actualizar(resultId, datosDelProducto, req.user.id, req.user.tipo);
            res.status(200).json(productoModificado);
        } catch (error) {
            if (error instanceof accesoARecursoAjeno) {
                return res.status(403).json(error);
            }
            next(error);
        }
    }

    /**
     * @swagger
     * /productos/{id}:
     *   patch:
     *     summary: Actualiza parcialmente un producto existente.
     *     tags: [Productos]
     *     security:
     *       - bearerAuth: []
     *     description: Solo accesible por **ADMIN** o **VENDEDOR**.
     *     parameters:
     *       - in: path
     *         name: id
     *         required: true
     *         schema:
     *           type: string
     *         description: ID del producto a actualizar.
     *     requestBody:
     *       required: true
     *       content:
     *         application/json:
     *           schema:
     *             type: object
     *             properties:
     *               vendedor:
     *                 type: string
     *               titulo:
     *                 type: string
     *               descripcion:
     *                 type: string
     *               categorias:
     *                 type: array
     *                 items:
     *                   type: object
     *                   properties:
     *                     nombre:
     *                       type: string
     *                     descripcion:
     *                       type: string
     *               precio:
     *                 type: number
     *               moneda:
     *                 type: string
     *                 enum: [PESO_ARG, DOLAR_USA, REAL]
     *               stock:
     *                 type: number
     *               fotos:
     *                 type: array
     *                 items:
     *                   type: string
     *               unidades_vendidas:
     *                 type: number
     *               activo:
     *                 type: boolean
     *     responses:
     *       200:
     *         description: Producto modificado correctamente.
     *       400:
     *         description: Datos inválidos o no proporcionados.
     *       401:
     *         description: Token faltante o inválido.
     *       403:
     *         description: Rol sin permisos.
     *       404:
     *         description: Producto no encontrado.
     */


    async patch(req, res, next) {
        try {
            const resultId = validateId(req.params.id);
            const partial = productoInputSchema.partial();

            const parsedData = partial.safeParse(req.body);
            if (!parsedData.success) {
                throw new campoNoValidoError(req.body);
            }

            let fotosUrls = [];
            if (req.files) {
                fotosUrls = req.files.map(file => {
                    return `/${file.path}`.replace(/\\/g, '/');
                });
            }

            const datosDelProducto = {
                ...parsedData,
                fotos: fotosUrls
            };

            const productoModificado = await this.productoService.actualizarParcial(resultId, datosDelProducto, req.user.id, req.user.tipo);
            res.status(200).json(productoModificado);
        } catch (error) {
            if (error instanceof accesoARecursoAjeno) {
                return res.status(403).json(error);
            }
            next(error);
        }
    }


}
