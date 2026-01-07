import request from 'supertest';
import { app } from '../../app.js';
import { MongoMemoryServer } from 'mongodb-memory-server';
import mongoose from 'mongoose';
import jwt from 'jsonwebtoken';
import dotenv from 'dotenv';
import {describe, beforeAll, afterAll, it, expect} from "@jest/globals";


import { UsuarioModel } from '../../schemas/usuarioSchema.js';
import { productoModel } from '../../schemas/productos/productoSchema.js';
import { PedidoModel } from '../../schemas/pedidos/pedidoSchema.js';
import { TipoUsuario } from '../../entities/domain/enums/TipoUsuario.js';

dotenv.config();

let mongoServer;
let tokenComprador, tokenVendedor, tokenAdmin;
let compradorId, vendedorId;
let productoDelVendedor, pedidoDelComprador;

const crearToken = (usuario) => {
    return jwt.sign(
        { id: usuario._id, tipo: usuario.tipo, nombre: usuario.nombre },
        process.env.JWT_SECRET
    );
};


beforeAll(async () => {
    mongoServer = await MongoMemoryServer.create();
    const mongoUri = mongoServer.getUri();
    await mongoose.connect(mongoUri);

    const comprador = await UsuarioModel.create({
        nombre: 'Comprador de Prueba', email: 'comprador@test.com',
        password: 'contra', tipo: TipoUsuario.COMPRADOR
    });
    const vendedor = await UsuarioModel.create({
        nombre: 'Vendedor de Prueba', email: 'vendedor@test.com',
        password: 'contra', tipo: TipoUsuario.VENDEDOR
    });
    const admin = await UsuarioModel.create({
        nombre: 'Admin de Prueba', email: 'admin@test.com',
        password: 'contra', tipo: TipoUsuario.ADMIN
    });

    compradorId = comprador._id;
    vendedorId = vendedor._id;

    productoDelVendedor = await productoModel.create({
        vendedor: vendedorId,
        titulo: 'Producto para Test',
        precio: 100,
        moneda: 'PESO_ARG',
        stock: 10,
        categorias: [{ nombre: 'Test' }]
    });

    pedidoDelComprador = await PedidoModel.create({
        comprador: compradorId,
        itemsPedidos: [{
            producto: productoDelVendedor._id,
            cantidad: 2,
            precioUnitario: 100
        }],
        total: 200,
        direccionEntrega: {
            calle: 'Calle Re Loca',
            numero: '123',
            piso: '1',
            departamento: 'C',
            altura: '123',
            ciudad: 'Ciudad de la Luz',
            provincia: 'Este',
            pais: 'Solmaria',
            codigoPostal: '12345'
        }
    });

    tokenComprador = crearToken(comprador);
    tokenVendedor = crearToken(vendedor);
    tokenAdmin = crearToken(admin);
});

afterAll(async () => {
    await mongoose.disconnect();
    await mongoServer.stop();
});



describe('GET /pedidos/mis-pedidos', () => {


    it('debería devolver 200 y los pedidos del COMPRADOR', async () => {

        const res = await request(app)
            .get('/pedidos/mis-pedidos')
            .set('Authorization', `Bearer ${tokenComprador}`);


        expect(res.statusCode).toBe(200);
        expect(res.body).toBeInstanceOf(Array);
        expect(res.body.length).toBe(1);
        expect(res.body[0].comprador.toString()).toBe(compradorId.toString());
    });


    it('debería devolver 200 y los pedidos del VENDEDOR', async () => {

        const res = await request(app)
            .get('/pedidos/mis-pedidos')
            .set('Authorization', `Bearer ${tokenVendedor}`);

        expect(res.statusCode).toBe(200);
        expect(res.body).toBeInstanceOf(Array);
        expect(res.body.length).toBe(1);

        const item = res.body[0].itemsPedidos[0];
        expect(item.producto.toString()).toBe(productoDelVendedor._id.toString());
    });

    it('debería devolver 403 Forbidden si el usuario es ADMIN', async () => {
        const res = await request(app)
            .get('/pedidos/mis-pedidos')
            .set('Authorization', `Bearer ${tokenAdmin}`);

        expect(res.statusCode).toBe(403);
    });


    it('debería devolver 403 Unauthorized si no se provee token', async () => {

        const res = await request(app)
            .get('/pedidos/mis-pedidos');


        expect(res.statusCode).toBe(403);
    });
});