import { z } from "zod";

export const zodValidator = (schema, source = "body") => {
    return (req, res, next) => {
        try {
            const data = schema.parse(req[source]);
            req.validatedData = data; 
            next();
        } catch (error) {
            if (error instanceof z.ZodError) {
                return res.status(400).json({ errors: error.errors });
            }
            next(error);
        }
    };
};