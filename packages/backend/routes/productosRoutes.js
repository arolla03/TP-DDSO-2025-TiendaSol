import express from "express";
const router = express.Router();
import {ProductoController} from "../controllers/productoController.js";
import { ProductoErrorHandler } from "../middlewares/productosMiddleware.js";
import { zodValidator } from "../middlewares/validador.js";
import { priceQuerySchema } from "../middlewares/priceQuerySchema.js";
import { productoInputSchema, ObjectIdSchema } from "../schemas/productos/productoSchema.js";
import { ca } from "zod/locales";
import multer from "multer";
import {autenticarToken, verificarRol} from "../middlewares/jwtMiddleware.js";
import {TipoUsuario} from "../entities/domain/enums/TipoUsuario.js";
import {validarPatchComprador} from "../middlewares/validadorPatchComprador.js";

const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, 'uploads/');
    },
    filename: function (req, file, cb) {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, uniqueSuffix + '-' + file.originalname);
    }
});

const subir = multer({ storage: storage });



const pathProductos = "/productos";

export default function productosRoutes(getController){
    const router = express.Router() 

    router.get(pathProductos,
        zodValidator(priceQuerySchema, "query"),
        async (req,res,next) => {
        try {
            await getController(ProductoController).findAll(req,res,next)
        } catch (err) {
            next(err);
        }
    });

    router.get(pathProductos + "/:id",
        autenticarToken , verificarRol([TipoUsuario.ADMIN, TipoUsuario.COMPRADOR, TipoUsuario.VENDEDOR]),
        async (req, res, next) => {
        try {
            await getController(ProductoController).findById(req, res, next)
        } catch (err) {
            next(err)
        }
    });

    router.delete(pathProductos + "/:id",
        autenticarToken , verificarRol([TipoUsuario.ADMIN, TipoUsuario.VENDEDOR]),
        async (req, res, next) => {
        try {
            await getController(ProductoController).delete(req, res, next)
        } catch (err) {
            next(err)
        }
    });

    router.post(pathProductos,
        autenticarToken , verificarRol([TipoUsuario.ADMIN, TipoUsuario.VENDEDOR]), subir.array('fotos', 5),
        async (req, res, next) => {
        try {

            await getController(ProductoController).create(req, res, next)
        } catch (err) {
            next(err)
        }
    })
  

    router.put( pathProductos + "/:id",
        autenticarToken , verificarRol([TipoUsuario.ADMIN, TipoUsuario.VENDEDOR]), subir.array('fotos', 5),
        async (req, res, next) => {
            try {
                await getController(ProductoController).update(req, res, next);
            } catch (err) {
                next(err);
            }
        }
    );


    router.patch(pathProductos + "/:id",
        autenticarToken , verificarRol([TipoUsuario.ADMIN, TipoUsuario.VENDEDOR]), subir.array('fotos', 5),
        async (req, res, next) => {
        try {
            await getController(ProductoController).patch(req, res, next);
        } catch (err) {
            next(err);
        }
    }
    );




    router.use(ProductoErrorHandler);
    return router;
}

