import {ProductoService} from "../../services/productoService.js";
import {jest, expect, test, beforeEach, describe} from '@jest/globals';
import {ProductoDTO} from "../../entities/domain/dto/ProductoDTO.js";


describe("ProductoService", () => {
    let productoService;
    const mockProductoRepository = {
        findById: jest.fn(),
        findByPage: jest.fn(),
        contarTodosFiltrados: jest.fn(),
    };

    beforeEach(() => {
        jest.clearAllMocks();
        productoService = new ProductoService(mockProductoRepository);
        
    });

    test("findById debería devolver un producto por su ID", async () => {
        const productoId = "12345";
        const productoMock = {
            id: productoId,
            titulo: "Producto de prueba",
            precio: 100,
            stock: 10,
        };

        mockProductoRepository.findById.mockResolvedValue(productoMock);

        const resultado = await productoService.findById(productoId);

        expect(mockProductoRepository.findById).toHaveBeenCalledWith(productoId);

        expect(resultado).toBeInstanceOf(ProductoDTO);
        expect(resultado.titulo).toEqual(productoMock.titulo);
    });

    test("findAll debería devolver productos paginados con filtros", async () => {
        const page = 1;
        const limit = 10;
        const filtros = { categoria: "tecnología" };
        const sortBy = "precio";
        const ordenamiento = "asc";

        const productosMock = [
            { id: "1", titulo: "Producto 1", precio: 100, categoria: "tecnología" },
            { id: "2", titulo: "Producto 2", precio: 200, categoria: "tecnología" },
            { id: "3", titulo: "Producto 3", precio: 200, categoria: "jardineria" },
        ];

        const totalProductos = 20;

        mockProductoRepository.findByPage.mockResolvedValue(productosMock);
        mockProductoRepository.contarTodosFiltrados.mockResolvedValue(totalProductos);

        const resultado = await productoService.findAll(page, limit, filtros, sortBy, ordenamiento);

        expect(mockProductoRepository.findByPage).toHaveBeenCalledWith(
            page,
            limit,
            filtros,
            sortBy,
            ordenamiento
        );
        expect(mockProductoRepository.contarTodosFiltrados).toHaveBeenCalledWith(filtros);

        expect(resultado.pagina).toBe(page);
        expect(resultado.perPage).toBe(limit);
        expect(resultado.total).toBe(totalProductos);
        expect(resultado.totalPaginas).toBe(Math.ceil(totalProductos / limit));


        expect(resultado.data).toBeInstanceOf(Array);
        expect(resultado.data.length).toBe(productosMock.length);
        expect(resultado.data[0]).toBeInstanceOf(ProductoDTO);
        expect(resultado.data[0].titulo).toBe(productosMock[0].titulo);
    });

    test("findAll debería devolver productos paginados sin filtros", async () => {
        const page = 1;
        const limit = 5;
        const filtros = {};
        const sortBy = "titulo";
        const ordenamiento = "desc";

        const productosMock = [
            { id: "1", titulo: "Producto A", precio: 50 },
            { id: "2", titulo: "Producto B", precio: 150 },
        ];

        const totalProductos = 10;

        mockProductoRepository.findByPage.mockResolvedValue(productosMock);
        mockProductoRepository.contarTodosFiltrados.mockResolvedValue(totalProductos);

        const resultado = await productoService.findAll(page, limit, filtros, sortBy, ordenamiento);

        expect(mockProductoRepository.findByPage).toHaveBeenCalledWith(
            page,
            limit,
            filtros,
            sortBy,
            ordenamiento
        );
        expect(mockProductoRepository.contarTodosFiltrados).toHaveBeenCalledWith(filtros);

        expect(resultado.pagina).toBe(page);
        expect(resultado.perPage).toBe(limit);
        expect(resultado.total).toBe(totalProductos);
        expect(resultado.totalPaginas).toBe(Math.ceil(totalProductos / limit));


        expect(resultado.data).toBeInstanceOf(Array);
        expect(resultado.data.length).toBe(productosMock.length);
        expect(resultado.data[0]).toBeInstanceOf(ProductoDTO);
        expect(resultado.data[0].titulo).toBe(productosMock[0].titulo);
        expect(resultado.data[1].titulo).toBe(productosMock[1].titulo);
    });
});