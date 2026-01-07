import mongoose from 'mongoose';
import { ItemPedidoSchema } from './itemPedidoSchema.js';
import { DireccionEntregaSchema } from './direccionEntregaSchema.js';
import { CambioEstadoPedidoSchema } from './cambioEstadoPedidoSchema.js';
import {Pedido} from "../../entities/domain/pedido/pedido.js";

const PedidoSchema = new mongoose.Schema({
    comprador: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Usuario',
        required: true
    },
    itemsPedidos: {
        type: [ItemPedidoSchema],
        required: true
    },
    total: {
        type: Number,
        required: true,
        min: 0
    },
    moneda: {
        type: String,
        required: true,
        enum: ['PESO_ARG', 'DOLAR_USA', 'REAL'],
        default: 'PESO_ARG'
    },
    direccionEntrega: {
        type: DireccionEntregaSchema,
        required: true
    },
    estado: {
        type: String,
        required: true,
        enum: ['PENDIENTE', 'CONFIRMADO', 'EN_PREPARACION','ENVIADO', 'ENTREGADO', 'CANCELADO'],
        default: 'PENDIENTE'
    },
    fechaCreacion: {
        type: Date,
        required: true,
        default: Date.now
    },
    historialEstados: {
        type: [CambioEstadoPedidoSchema],
        default: []
    }
}, { 
    timestamps: true,
    collection: 'pedidos' 
});

export const PedidoModel = mongoose.model('Pedido', PedidoSchema);