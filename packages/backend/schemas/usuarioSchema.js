import mongoose from 'mongoose';
import { NotificacionSchema } from './notificacionSchema.js';
import { Usuario } from '../entities/domain/usuario.js';

const UsuarioSchema = new mongoose.Schema({
    nombre: {
        type: String,
        required: true
    },
    password: {
        type: String,
        required: true
    },
    email: {
        type: String,
        required: true
    },
    telefono: {
        type: String
    },
    tipo: {
        type: String,
        enum: ['COMPRADOR', 'VENDEDOR', 'ADMIN'],
        required: true
    },
    fechaAlta: {
        type: Date,
        default: Date.now
    },
    notificaciones: {
        type: [NotificacionSchema],
        default: []
    }
}, { 
    timestamps: true,
    collection: 'usuarios' 
});

UsuarioSchema.loadClass(Usuario);

export const UsuarioModel = mongoose.model('Usuario', UsuarioSchema);