import mongoose from 'mongoose';
import dotenv from 'dotenv';

dotenv.config();

export class MongoDBClient {
    static async connect() {
        try {
            const uri = process.env.MONGODB_URI;

            if (!uri) {
                throw new Error('Falta la variable MONGODB_URI en el archivo .env');
            }

            /*const conn = await mongoose.connect(uri, {
                useNewUrlParser: true,
                useUnifiedTopology: true,
            });*/
            const conn = await mongoose.connect(uri, {
                dbName: "TiendaSol",
            });

            console.log(`✅ MongoDB Atlas conectado: ${conn.connection.host}`);
            console.log('🧠 Base conectada:', conn.connection.name);
        } catch (error) {
            console.error(`❌ Error al conectar con MongoDB: ${error.message}`);
            process.exit(1);
        }
    }
}
