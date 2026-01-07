import mongoose from 'mongoose';

export const CategoriaSchema = new mongoose.Schema({
    nombre: {
        type: String,
        required: true
    }
}, { _id: false });

