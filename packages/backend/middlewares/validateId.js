import mongoose from "mongoose";
import { z } from "zod";

export const validateId = (id) => {
    const parsed = z
        .string()
        .refine((val) => mongoose.Types.ObjectId.isValid(val), {
            message: "ID inválido",
        })
        .parse(id);
    return parsed;
};
