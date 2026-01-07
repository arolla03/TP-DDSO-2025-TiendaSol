import { z } from "zod";
import { ErrorFiltradoPrecioIncorrecto } from "../errors/filtroPrecioIncorrecto.js";

export const priceQuerySchema = z.object({
    minPrice: z
        .string()
        .optional()
        .transform((val) => (val !== undefined ? Number(val) : undefined))
        .refine((val) => val === undefined || !isNaN(val), { message: "minPrice debe ser un número" }),

    maxPrice: z
        .string()
        .optional()
        .transform((val) => (val !== undefined ? Number(val) : undefined))
        .refine((val) => val === undefined || !isNaN(val), { message: "maxPrice debe ser un número" }),

    moneda: z.enum(["PESO_ARG", "DOLAR_USA", "REAL"]).optional(),
})
    .superRefine((data, ctx) => {
        // Solo aplicamos la validación si ambos valores están definidos y son números
        if (data.minPrice !== undefined && data.maxPrice !== undefined) {
            if (data.minPrice > data.maxPrice) {
                throw new ErrorFiltradoPrecioIncorrecto(data.minPrice, data.maxPrice);
            }
        }
    });
;
