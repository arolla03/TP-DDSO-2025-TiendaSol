import { productoModel } from "../../schemas/productos/productoSchema.js"
import mongoose from "mongoose";
export class ProductoRepository {
    constructor() {
        this.model = productoModel;
    }

    async findByPage(page, limit, filtros, sortBy, ordenamiento) {
        const skip = (page - 1) * limit;

        const ordenAscDesc = ordenamiento === "asc" ? 1 : -1;
        const criterioOrdenamiento = { [sortBy]: ordenAscDesc };

        const productos = await this.model
            .find(filtros)
            .populate('vendedor', 'nombre')
            .sort(criterioOrdenamiento) 
            .skip(skip)
            .limit(limit)
            .lean();

        return productos;
    }

    async contarTodosFiltrados(filtros) {
        const count = await this.model
            .countDocuments(filtros);
        return count;
    }

    async findById(id) {
        return await this.model.findById(id).lean();
    }
    async findByVendedor(vendedorId){
        if (!mongoose.Types.ObjectId.isValid(vendedorId)) {
            return [];
        }
        return this.model.find({vendedor: vendedorId}).lean();
    }

    async delete(id) {
        return await this.model.findByIdAndDelete(id);
    }

    async save(producto) {
        const nuevoProducto = new this.model(producto);
        return await nuevoProducto.save();
    }

    async actualizar(id,data) {
        return await this.model.findByIdAndUpdate(
            id,
            { $set: data },
            { new: true } // Devuelve el documento actualizado
        ).lean();
    }

    async actualizarParcial(id, data) {
        return await productoModel.findByIdAndUpdate(
            id,
            { $set: data },
            { new: true }
        ).lean();
    }

            async reducirStock(productoId, cantidad) {
        return await this.model.findByIdAndUpdate(
            productoId,
            { 
                $inc: { 
                    stock: -cantidad,
                    unidades_vendidas: cantidad 
                } 
            },
            { new: true }
        ).lean();
    }

    async aumentarStock(productoId, cantidad) {
        return await this.model.findByIdAndUpdate(
            productoId,
            { 
                $inc: { 
                    stock: cantidad,
                    unidades_vendidas: -cantidad 
                } 
            },
            { new: true }
        ).lean();
    }
}

export const productoRepository = new ProductoRepository();