import mongoose from 'mongoose';
import { UsuarioModel } from "../../schemas/usuarioSchema.js";

export class UsuarioRepository {
    constructor() {
        this.model = UsuarioModel;
    }

    async findByPage(page, limit) {
        const skip = (page - 1) * limit;
        const usuarios = await this.model
            .find()
            .skip(skip)
            .limit(limit)
            .lean();
        return usuarios;
    }

    async findById(id) {
        return this.model.findById(id);
    }

    async findByMail(email) {
        return this.model.findOne({email}).lean();
    }
    
    async contarTodos() {
        const count = await this.model.countDocuments();
        return count;
    }

    async save(usuario) {
        const nuevoUsuario = new this.model(usuario);
        return await nuevoUsuario.save();
    }

    async delete(id) {
        return await this.model.findByIdAndDelete(id);
    }

    async update(usuario) {
        return this.model.findByIdAndUpdate(
            usuario._id,
            usuario,
            {new: true}
        ).lean();
    }

    async agregarNotificacion(notificacion) {
        return this.model.findByIdAndUpdate(notificacion.usuarioDestino,
            {$push: {notificaciones: notificacion}}, );
    }
}

export const usuarioRepository = new UsuarioRepository();