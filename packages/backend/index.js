import { app, server } from './app.js';
import { MongoDBClient } from "./config/database.js";
import dotenv from "dotenv";

dotenv.config();

MongoDBClient.connect();

server.launch();