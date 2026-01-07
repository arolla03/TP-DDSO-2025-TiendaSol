import { app, server } from './app.js'; // 1. Importa el motor configurado
import { MongoDBClient } from "./config/database.js";
import dotenv from "dotenv";

dotenv.config();

MongoDBClient.connect();

server.launch();