import mongoose from 'mongoose';

export const CambioEstadoPedidoSchema = new mongoose.Schema({
    fecha: {
        type: Date,
        required: true,
        default: Date.now
    },
    estado: {
        type: String,
        required: true,
        enum: ['PENDIENTE', 'CONFIRMADO', 'EN_PREPARACION','ENVIADO', 'ENTREGADO', 'CANCELADO']
    },
    usuario: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Usuario',
        required: true
    },
    motivo: {
        type: String
    }
}, { _id: false });
