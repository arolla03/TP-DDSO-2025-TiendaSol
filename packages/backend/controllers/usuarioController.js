    import {z} from "zod";
    import mongoose from "mongoose";
    import { validateId } from "../middlewares/validateId.js";
    import {nombreUsuarioEnUsoError} from "../errors/nombreUsuarioEnUsoError.js";
    import {mailEnUsoError} from "../errors/mailEnUsoError.js";
    import {passwordOUsuarioIncorrectoError} from "../errors/passwordOUsuarioIncorrectoError.js";
    import {TipoUsuario} from "../entities/domain/enums/TipoUsuario.js";
    import {accesoARecursoAjeno} from "../errors/accesoARecursoAjeno.js";
    
    /**
     * @swagger
     * tags:
     *   name: Usuarios
     *   description: Operaciones sobre los usuarios
     */
    export class UsuarioController {
        constructor(UsuarioService) {
            this.usuarioService = UsuarioService;
    
              const ObjectIdSchema = z.string().refine(
                val => mongoose.Types.ObjectId.isValid(val),
                { message: "ID inválido" }
            );
    
             this.schemas = {
                findById: z.object({
                    id: ObjectIdSchema,
                }),
                crearUsuario: z.object({
                    nombre: z.string(),
                    password: z.string(),
                    email: z.string().email(),
                    telefono: z.string(),
                    tipo: z.enum(["VENDEDOR", "COMPRADOR", "ADMIN"]),
                    }),
                borrarUsuarioSegunId: z.object({
                    id: ObjectIdSchema,
                }),
                 login: z.object({
                     email: z.string().email(),
                     password: z.string()
                 }),
                 cambioContrasenia: z.object({
                     email: z.string().email(),
                     password: z.string(),
                     nuevaPassword: z.string()
                 })
             };
            };

        /**
         * @swagger
         * /usuarios:
         *   get:
         *     summary: Obtiene una lista paginada de usuarios
         *     description:
         *       Retorna los usuarios registrados en el sistema, con soporte para paginación.
         *       Solo los **ADMIN** pueden acceder a este endpoint.
         *     tags: [Usuarios]
         *     security:
         *       - bearerAuth: []
         *     x-roles-permitidos: [ADMIN]
         *     parameters:
         *       - in: query
         *         name: page
         *         schema:
         *           type: integer
         *           minimum: 1
         *           default: 1
         *         description: Número de página que se desea consultar.
         *       - in: query
         *         name: limit
         *         schema:
         *           type: integer
         *           minimum: 1
         *           maximum: 100
         *           default: 10
         *         description: Cantidad de usuarios por página.
         *     responses:
         *       200:
         *         description: Lista paginada de usuarios obtenida con éxito.
         *       204:
         *         description: No se encontraron usuarios.
         *       403:
         *         description: Acceso denegado. Solo administradores.
         *       500:
         *         description: Error interno del servidor.
         */
    
        async findAll(req, res, next) {
        try {
            const { page = 1, limit = 10 } = req.query;
            const usuariosPaginados = await this.usuarioService.findAll(Number(page), Number(limit), req.user.tipo);
    
    
    
            if (usuariosPaginados.length === 0) return res.status(204).send();
            res.status(200).json(usuariosPaginados);
    
        } catch (err) {
    
            if(err instanceof accesoARecursoAjeno){
                return res.status(403).json(err.message);
            }
            next(err);
        }
    }

        /**
         * @swagger
         * /usuarios/{id}:
         *   get:
         *     summary: Obtiene un usuario por su ID
         *     description:
         *       Retorna la información del usuario correspondiente al ID especificado.
         *       Pueden acceder **ADMIN, COMPRADOR y VENDEDOR**.
         *     tags: [Usuarios]
         *     security:
         *       - bearerAuth: []
         *     x-roles-permitidos: [ADMIN, COMPRADOR, VENDEDOR]
         *     parameters:
         *       - in: path
         *         name: id
         *         required: true
         *         schema:
         *           type: string
         *           example: "65215b0b8fca6e1bfc1e23a4"
         *         description: Identificador único del usuario (ObjectId de MongoDB).
         *     responses:
         *       200:
         *         description: Usuario encontrado con éxito.
         *       400:
         *         description: ID inválido.
         *       403:
         *         description: Acceso denegado.
         *       404:
         *         description: Usuario no encontrado.
         *       500:
         *         description: Error interno del servidor.
         */
    
        async findById(req, res, next) {
            try {
                const resultId = validateId(req.params.id);
                if (resultId.error) {
                    return res.status(400).json({ message: "ID inválido" });
                }
    
                const usuario = await this.usuarioService.findById(req.params.id, req.user.id, req.user.tipo);
                
                if (!usuario) {
                    return res.status(404).json({ message: "Usuario no encontrado" });
                }
                res.status(200).json(usuario);
            } catch (err) {
    
                if(err instanceof accesoARecursoAjeno){
                    return res.status(403).json(err.message);
                }
    
                next(err);
            }
    
        }

        /**
         * @swagger
         * /usuarios:
         *   post:
         *     summary: Crea un nuevo usuario
         *     description:
         *       Permite registrar un nuevo usuario en el sistema.
         *       Este endpoint **no requiere autenticación**.
         *     tags: [Usuarios]
         *     x-roles-permitidos: [PUBLICO]
         *     requestBody:
         *       required: true
         *       content:
         *         application/json:
         *           schema:
         *             type: object
         *             required:
         *               - nombre
         *               - password
         *               - email
         *               - telefono
         *               - tipo
         *             properties:
         *               nombre:
         *                 type: string
         *               password:
         *                 type: string
         *               email:
         *                 type: string
         *               telefono:
         *                 type: string
         *               tipo:
         *                 type: string
         *                 enum: [VENDEDOR, COMPRADOR, ADMIN]
         *     responses:
         *       201:
         *         description: Usuario creado correctamente.
         *       400:
         *         description: Error de validación.
         *       500:
         *         description: Error interno del servidor.
         */
    
        async crearUsuario(req, res, next) {
             try {
                 const body = await this.schemas.crearUsuario.parse({...req.body});
    
                const nuevoUsuario = await this.usuarioService.crearUsuario(body);
                res.status(201).json(nuevoUsuario);
            } catch (error) {
                 if (error instanceof nombreUsuarioEnUsoError) {
                     return res.status(400).json({ errors: error.message });
                 }
    
                if (error instanceof mailEnUsoError) {
                    return res.status(400).json({ errors: error.message });
                }
    
                if (error instanceof z.ZodError) {
                    return res.status(400).json({ errors: error.errors });
                }
                next(error);
            }
        }

        /**
         * @swagger
         * /usuarios/{id}:
         *   delete:
         *     summary: Elimina un usuario por su ID
         *     description:
         *       Permite eliminar un usuario existente.
         *       Pueden acceder **ADMIN, COMPRADOR y VENDEDOR**.
         *     tags: [Usuarios]
         *     security:
         *       - bearerAuth: []
         *     x-roles-permitidos: [ADMIN, COMPRADOR, VENDEDOR]
         *     parameters:
         *       - in: path
         *         name: id
         *         required: true
         *         schema:
         *           type: string
         *     responses:
         *       200:
         *         description: Usuario eliminado correctamente.
         *       400:
         *         description: ID inválido.
         *       403:
         *         description: Acceso denegado.
         *       404:
         *         description: Usuario no encontrado.
         *       500:
         *         description: Error interno del servidor.
         */
    
        async borrarUsuarioSegunId (req, res, next){
            try{
                const data = await this.schemas.borrarUsuarioSegunId.parse({...req.params})
                const id = data.id;
                const usuarioBorrado = await this.usuarioService.borrarUsuario(id);
    
    
    
                if (!usuarioBorrado) return res.status(404).json({ message: "Usuario no encontrado" });
    
                res.status(200).json(usuarioBorrado);
    
            } catch (error){
                   if (error instanceof z.ZodError) {
                    return res.status(400).json({ errors: error.errors });
                }
                   if (error instanceof accesoARecursoAjeno){
                       return res.status(403).json(error.message);
                   }
                next(error);
            }
        }

        /**
         * @swagger
         * /usuarios/login:
         *   post:
         *     summary: Autentica un usuario
         *     description:
         *       Inicia sesión con email y contraseña.
         *       No requiere autenticación previa.
         *     tags: [Usuarios]
         *     x-roles-permitidos: [PUBLICO]
         *     requestBody:
         *       required: true
         *       content:
         *         application/json:
         *           schema:
         *             type: object
         *             properties:
         *               email:
         *                 type: string
         *               password:
         *                 type: string
         *     responses:
         *       200:
         *         description: Login exitoso. Devuelve un token JWT.
         *       400:
         *         description: Datos inválidos.
         *       401:
         *         description: Credenciales incorrectas.
         *       500:
         *         description: Error interno del servidor.
         */

        async login(req, res, next) {
            try {
                const credenciales = await this.schemas.login.parse(req.body);
    
                const {token} = await this.usuarioService.loguear(credenciales);
    
                res.status(200).json({ token });
    
            } catch (error) {
                if (error instanceof passwordOUsuarioIncorrectoError) {
                    console.error('Credenciales incorrectas', req.body.email);
                    return res.status(401).json({
                        errors: [
                            {
                                path: ['email', 'password'],
                                message: error.message
                            }
                        ]
                    });
                }
    
                if (error instanceof z.ZodError) {
                    return res.status(400).json({ errors: error.errors });
                }
                next(error);
            }
        }

        /**
         * @swagger
         * /usuarios/cambio-password:
         *   patch:
         *     summary: Cambia la contraseña de un usuario
         *     description:
         *       Permite a cualquier usuario cambiar su contraseña actual.
         *       No requiere token, solo credenciales válidas.
         *     tags: [Usuarios]
         *     x-roles-permitidos: [PUBLICO]
         *     requestBody:
         *       required: true
         *       content:
         *         application/json:
         *           schema:
         *             type: object
         *             properties:
         *               email:
         *                 type: string
         *               password:
         *                 type: string
         *               nuevaPassword:
         *                 type: string
         *     responses:
         *       200:
         *         description: Contraseña actualizada correctamente.
         *       400:
         *         description: Datos inválidos.
         *       401:
         *         description: Credenciales incorrectas.
         *       500:
         *         description: Error interno del servidor.
         */

        async cambioContrasenia(req, res, next) {
            try {
                const datos = await this.schemas.cambioContrasenia.parse(req.body);
    
                await this.usuarioService.cambiarPassword(
                    {email: datos.email, password: datos.password},
                    datos.nuevaPassword
                );
    
                res.status(200).json({message: "Contraseña actualizada correctamente"});
    
            } catch (error) {
                if (error instanceof passwordOUsuarioIncorrectoError) {
                    return res.status(401).json({
                        errors: [
                            {
                                path: ['email', 'password'],
                                message: error.message
                            }
                        ]
                    });
                }
    
                if (error instanceof z.ZodError) {
                    return res.status(400).json({errors: error.errors});
                }
                next(error);
            }
        }
    }