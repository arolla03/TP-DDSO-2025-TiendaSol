import mongoose from "mongoose";
import { PedidoModel } from "../../schemas/pedidos/pedidoSchema.js";

export class PedidoRepository {
    constructor() {
        this.model = PedidoModel;
    }

    async findByPage(numeroPagina, elementosPorPagina, filtros) {
        const offset  = (numeroPagina - 1) * elementosPorPagina;
        const pedidos = await this.findAll();
        return pedidos.slice(offset, offset + elementosPorPagina);
    }

    async findAll() {
        return await this.model.find();
    }

    async findById(id) {
        const producto = await this.model.findById(id).lean();
        if (!producto) {
            console.log('Pedido no encontrado con ID:', id);
        }
        
        return producto;
    }

    async findAllByProductIds(productIds, estado) {

        const query = {
            "itemsPedidos.producto": { $in: productIds }
        };

        if (estado) {
            query.estado = estado;
        }

        return this.model.find(query);
    }

    async findByIdWithMethods(id) {
    if (!mongoose.Types.ObjectId.isValid(id)) {
        return null;
    }
    return await this.model.findById(id); 
    }

    async findByComprador(compradorId, estado) {
        if (!mongoose.Types.ObjectId.isValid(compradorId)) {
            return [];
        }


        const query = {
            comprador: compradorId
        };

        if (estado) {
            query.estado = estado;
        }

        return this.model.find(query).lean();
    }

    async findByIDAndShowEstados(id) {
        return await this.model
            .findById(id)
            .select('historialEstados')
    }

    async findByIDAndShowItems(id) {
        return await this.model
            .findById(id)
            .select('itemsPedidos')
    }

    async save(pedido) {
    try {
        const nuevoPedido = new this.model(pedido);
        const resultado = await nuevoPedido.save();
        return resultado;
    } catch (error) {
        throw error;
    }
}

async update(id, pedidoModificado) {
    try {
        const resultado = await this.model.findByIdAndUpdate(
            id, 
            pedidoModificado, 
            { new: true, runValidators: true }
        );
        return resultado;
    } catch (error) {
        throw error;
    }
}

    async delete(id) {
        return await this.model.findByIdAndDelete(id);
    }
}

export const pedidoRepository = new PedidoRepository();


