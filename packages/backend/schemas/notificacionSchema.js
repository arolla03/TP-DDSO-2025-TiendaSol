import mongoose from 'mongoose';

export const NotificacionSchema = new mongoose.Schema({
    mensaje: {
        type: String,
        required: true
    },
    leida: {
        type: Boolean,
        default: false
    },
    fechaAlta: {
        type: Date,
        default: Date.now
    },
    fechaLectura: {
        type: Date,
        default: null
    }
});