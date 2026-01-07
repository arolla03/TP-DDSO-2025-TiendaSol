import { Producto } from "../entities/domain/producto/Producto.js";
import { CampoFaltanteError } from "../errors/campoFaltanteError.js";
import { ErrorProductoNoEncontrado } from "../errors/productoNoEncontrado.js";
import { z } from "zod";
import { productoInputSchema } from "../schemas/productos/productoSchema.js";
import { ProductoDTO } from "../entities/domain/dto/ProductoDTO.js";
import {PedidoService} from "./pedidoService.js";
import { accesoARecursoAjeno } from "../errors/accesoARecursoAjeno.js";
import { TipoUsuario } from "../entities/domain/enums/TipoUsuario.js";
import {cantidadInvalidaError} from "../errors/cantidadInvalidaError.js"
import {ErrorProductoNoDisponible} from "../errors/productoSinStock.js";

export class ProductoService {
    constructor(productoRepository) {
        this.productoRepository = productoRepository;
    } 

    async findAll(page, limit, filtros, sortBy, ordenamiento) {
        const numeroPagina = Math.max(Number(page), 1);
        const elementosXPagina = Math.min(Math.max(Number(limit), 1), 50);
        

        const productos = await this.productoRepository.findByPage(
            numeroPagina,
            elementosXPagina,
            filtros,
            sortBy,
            ordenamiento
        );

        const productosDTO = productos.map(p => this.productoToDTO(p));
        const total = await this.productoRepository.contarTodosFiltrados(filtros);
        const totalPaginas = Math.ceil(total / elementosXPagina);

    return {
        pagina: numeroPagina,
        perPage: elementosXPagina,
        total: total,
        totalPaginas: totalPaginas,
        data: productosDTO,
    };
}

    async findById(id) {
        const producto = await this.productoRepository.findById(id);
        if (producto === null) {
            throw new ErrorProductoNoEncontrado(id);
        }
        return this.productoToDTO(producto);
    }

    async delete(id, userId, userTipo) {
        const productoAeliminar = await this.productoRepository.findById(id);
        if (productoAeliminar === null) {
            throw new ErrorProductoNoEncontrado(id);
        }

        if (userId !== productoAeliminar.vendedor.toString() && userTipo !== TipoUsuario.ADMIN) {
            throw new accesoARecursoAjeno();
        }

        await this.productoRepository.delete(id);
        return this.productoToDTO(productoAeliminar);
    }

    async crear(data, userId, userTipo) {

    if (data.vendedor && userId !== data.vendedor.toString() && userTipo !== TipoUsuario.ADMIN) {
        throw new accesoARecursoAjeno();
    }

    const producto = new this.productoRepository.model(data);
    const productCreado = await producto.save();
    return this.productoToDTO(productCreado);
    }

    async actualizar(id, data, userId, userTipo) {
        const producto = await this.productoRepository.findById(id);
        if (!producto) {
            throw new ErrorProductoNoEncontrado(id);
        }

        if (userId !== producto.vendedor.toString() && userTipo !== TipoUsuario.ADMIN) {
            throw new accesoARecursoAjeno();
        }

        const camposRequeridos = [
            'titulo', 'descripcion', 'categorias',
            'precio', 'moneda', 'stock', 'fotos'
        ];

        let camposFaltantes = [];

        for (const campo of camposRequeridos) {
            if (data[campo] === undefined || data[campo] === null) {
                camposFaltantes.push(campo);
            }
        }

        if (camposFaltantes.length > 0) {
            throw new CampoFaltanteError(camposFaltantes);
        }

        const actualizado = await this.productoRepository.actualizar(id, data);
        return this.productoToDTO(actualizado);
    }



    async actualizarParcial(id, data, userId, userTipo) {
        const producto = await this.productoRepository.findById(id);
        if (!producto) {
            throw new ErrorProductoNoEncontrado(id);
        }

        if (userId !== producto.vendedor.toString() && userTipo !== TipoUsuario.ADMIN) {
            throw new accesoARecursoAjeno();
        }

        try {
            productoInputSchema.partial().parse(data);
        } catch (error) {
            if (error instanceof z.ZodError) {
                const errores = error.errors.map(e => ({
                    campo: e.path.join('.'),
                    mensaje: e.message
                }));
                const mensaje = errores.map(e => `${e.campo}: ${e.mensaje}`).join(", ");
                const err = new Error(`Datos inválidos: ${mensaje}`);
                err.status = 400;
                throw err;
            }
            throw error;
        }

        const actualizado = await this.productoRepository.actualizarParcial(id, data);
        return this.productoToDTO(actualizado);
    }

    async actualizarParcialCompra(id, cantidadVendida, userTipo) {
        const producto = await this.productoRepository.findById(id);
        if (!producto) throw new ErrorProductoNoEncontrado(id);

        if (userTipo === TipoUsuario.VENDEDOR) throw new accesoARecursoAjeno();

        if(typeof cantidadVendida !== "number" || cantidadVendida <= 0)
            throw new cantidadInvalidaError(id);

        if(cantidadVendida > producto.stock) throw new ErrorProductoNoDisponible(id);

        const actualizado = await this.productoRepository.reducirStock(id, cantidadVendida);
        return this.productoToDTO(actualizado);
    }

productoToDTO(producto) {
    return new ProductoDTO(
        producto._id, 
        producto.vendedor,
        producto.titulo,
        producto.descripcion,
        producto.categorias,
        producto.precio,
        producto.moneda,
        producto.fotos,
        producto.stock,
        producto.unidades_vendidas
    );
}
}

export const productoService = new ProductoService();
