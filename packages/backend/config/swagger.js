import swaggerJsdoc from "swagger-jsdoc";
import swaggerUi from "swagger-ui-express";

const options = {
    definition: {
        openapi: "3.0.3",
        info: {
            title: "API de Marketplace",
            version: "1.0.0",
            description: "Documentación de la API del proyecto del 2º Cuatrimestre 2025",
        },
        servers: [
            {
                url: "https://ddsogrupo8-1-0.onrender.com",
                description: "Servidor de Render",
            },
        ],
    },
    apis: ["./controllers/*.js"],
};

export const swaggerSpec = swaggerJsdoc(options);

export const swaggerDocs = (app) => {
    app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));
    console.log("📘 Swagger doc en https://ddsogrupo8-1-0.onrender.com");
};