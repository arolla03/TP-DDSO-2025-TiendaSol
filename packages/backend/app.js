import express from "express";
import { errorHandler } from "./middlewares/errorHandler.js";
import { Server } from "./server.js";
import dotenv from "dotenv";
import routes from "./routes/routes.js";
import cors from "cors";
import path from 'path';
import { fileURLToPath } from 'url';
import { swaggerDocs } from "./config/swagger.js";
import { ProductoController } from "./controllers/productoController.js"
import { ProductoService } from "./services/productoService.js"
import { ProductoRepository } from "./entities/repositories/productoRepository.js"


import { NotificacionController } from "./controllers/notificacionController.js";
import { NotificacionService } from "./services/notificacionService.js";
import { UsuarioRepository } from "./entities/repositories/usuarioRepository.js";
import { UsuarioController } from "./controllers/usuarioController.js";
import { UsuarioService } from "./services/usuarioService.js"

import { PedidoController } from "./controllers/pedidoController.js";
import { PedidoService } from "./services/pedidoService.js";
import { PedidoRepository } from "./entities/repositories/pedidoRepository.js";;

const app = express();
app.use(express.json());
app.use(
  cors({
    origin: process.env.ALLOWED_ORIGINS
      ? process.env.ALLOWED_ORIGINS.split(",").map((o) => o.trim())
      : true,
  }),
);
swaggerDocs(app);


const port = process.env.SERVER_PORT || 8000;
dotenv.config();

const server = new Server(app, port)


app.get("/health", (req, res) => {
  res.status(200).json({ status: "UP"});
});

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

const productoRepository = new ProductoRepository()
const productoService = new ProductoService(productoRepository)
const productoController = new ProductoController(productoService)

server.setController(ProductoController, productoController)

const notificacionService = new NotificacionService()
const notificacionController = new NotificacionController(notificacionService)

server.setController(NotificacionController, notificacionController)

const usuarioRepository = new UsuarioRepository()
const usuarioService = new UsuarioService(usuarioRepository)
const usuarioController = new UsuarioController(usuarioService)

const pedidoRepository = new PedidoRepository();
const pedidoService = new PedidoService(pedidoRepository, productoRepository, usuarioRepository, notificacionService);
const pedidoController = new PedidoController(pedidoService);
server.setController(PedidoController, pedidoController);

server.setController(UsuarioController, usuarioController)
routes.forEach(route => server.addRoute(route))
server.configureRoutes();
app.use(errorHandler);


export { app, server };

