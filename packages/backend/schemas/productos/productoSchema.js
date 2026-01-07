import mongoose from 'mongoose';
import { z } from 'zod';
import { CategoriaSchema } from './categoriaSchema.js';
import { Producto } from '../../entities/domain/producto/Producto.js';

export const ObjectIdSchema = z.string().refine(
  val => mongoose.Types.ObjectId.isValid(val),
  { message: "ID inválido" }
);

export const productoInputSchema = z.object({
  // vendedor: ObjectIdSchema,
  titulo: z.string().min(2, "El título debe tener al menos 2 caracteres").max(90),
  descripcion: z.string().optional(),
    categorias: z.preprocess(
        (val) => {
            if (typeof val === "object") return val;
            if (typeof val === "string") return JSON.parse(val);
            return val;
        },
        z.array(z.object({nombre: z.string().min(2, "Cada categoría debe tener al menos 2 caracteres")}))
            .min(1, "Debe haber al menos una categoría")),

  precio: z.coerce.number().min(0, "El precio no puede ser negativo"),
  moneda: z.enum(["PESO_ARG", "DOLAR_USA", "REAL"]).default("PESO_ARG"),
  stock: z.coerce.number().min(0).default(0),
  fotos: z.array(z.string()).optional().default([]),
  unidades_vendidas: z.coerce.number().min(0).default(0),
  activo: z.coerce.boolean().default(false)
});

const ProductoSchema = new mongoose.Schema({
    vendedor: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Usuario',
        required: true
    },
    titulo: {
        type: String,
        required: true
    },
    descripcion: {
        type: String
    },
    categorias: {
        type: [CategoriaSchema],
        default: []
    },
    precio: {
        type: Number,
        required: true,
        min: 0
    },
    moneda: {
        type: String,
        enum: ['PESO_ARG', 'DOLAR_USA', 'REAL'],
        default: 'PESO_ARG'
    },
    stock: {
        type: Number,
        required: true,
        min: 0,
        default: 0
    },
    fotos: {
        type: [String],
        default: []
    },
    unidades_vendidas: {
        type: Number,
        required: true,
        min: 0,
        default: 0
    },
    activo: {
        type: Boolean,
        default: false
    }
}, { 
    timestamps: true,
    collection: 'productos' 
});

ProductoSchema.loadClass(Producto);

export const productoModel = mongoose.model('Producto', ProductoSchema);


