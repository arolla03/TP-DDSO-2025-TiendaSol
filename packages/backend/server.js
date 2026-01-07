
import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { errorHandler } from "./middlewares/errorHandler.js";
import * as path from "node:path";
import { fileURLToPath } from "node:url";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export class Server {
    #controllers = {}
    #app
    #routes

    constructor(app, port) {
        this.#app = app
        this.port = port
        this.#routes = []
        this.#app.use(express.json())
        this.#app.use('/uploads', express.static(path.join(__dirname, '..', 'uploads')));

        this.#app.use(
            cors({
                origin: process.env.ALLOWED_ORIGINS || "http://localhost:3000",
                credentials: true,
                methods: ["GET", "POST", "PATCH", "PUT", "DELETE"],
                allowedHeaders: ["Content-Type", "Authorization"],
                optionsSuccessStatus: 200
            })
        );

        this.#app.use((req, res, next) => {
            console.log(`[${req.method})] ${req.url} - Origin: ${req.headers.origin}`);
            next();
        });
    }

    get app() {
        return this.#app
    }

    setController(controllerClass, controller) {
        this.#controllers[controllerClass.name] = controller
    }

    getController(controllerClass) {
        const controller = this.#controllers[controllerClass.name]
        if (!controller) {
            throw new Error("Controller missing for the given route.")
        }
        return controller;
    }

    addRoute(route) {
        this.#routes.push(route)
    }


    configureRoutes() {
        this.#routes.forEach(route => this.#app.use(route(this.getController.bind(this))))


        this.#app.use((req, res, next) => {
            res.status(404).json({
                status: 'fail',
                message: "La ruta solicitada no existe"
            });
        });


        this.#app.use(errorHandler);
    }

    launch() {
        this.app.listen(this.port, () => {
            console.log("Server running on port " + this.port)
        });
    }
}