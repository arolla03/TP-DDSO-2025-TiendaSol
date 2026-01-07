import {UsuarioDTO} from "../entities/domain/dto/usuarioDTO.js";
import {ErrorUsuarioNoEncontrado} from "../errors/ErrorUsuarioNoEncontrado.js";
import {nombreUsuarioEnUsoError} from "../errors/nombreUsuarioEnUsoError.js";
import {mailEnUsoError} from "../errors/mailEnUsoError.js";
import bcrypt from "bcrypt";
import {passwordOUsuarioIncorrectoError} from "../errors/passwordOUsuarioIncorrectoError.js";
import jwt from "jsonwebtoken";
import {UsuarioRepository} from "../entities/repositories/usuarioRepository.js";
import {TipoUsuario} from "../entities/domain/enums/TipoUsuario.js";
import {accesoARecursoAjeno} from "../errors/accesoARecursoAjeno.js";

export class UsuarioService {
    constructor(usuarioRepository) {
        this.usuarioRepository = usuarioRepository;
}

    async findAll(page, limit, currentUserTipo) {

        if (currentUserTipo !== TipoUsuario.ADMIN) {
            throw new accesoARecursoAjeno('Solo ADMIN puede usar este endpoint');
        }

        const usuarios = await this.usuarioRepository.findByPage(page, limit);
        const total = await this.usuarioRepository.contarTodos();
        const totalPaginas = Math.ceil(total / limit);
        return { usuarios, total, totalPaginas };
    }

    async findById(id, currentUserId, currentUserTipo) {

        if (currentUserId !== id && currentUserTipo !== TipoUsuario.ADMIN) {
            throw new accesoARecursoAjeno('No puedes acceder a informacion de otro usuario, excepto si eres ADMIN.');
        }

        const usuario = await this.usuarioRepository.findById(id);
        return UsuarioDTO.from(usuario);
    }   

    async findByMail(email) {
        const usuario = await this.usuarioRepository.findByMail(email);
        if (!usuario) {
            throw new ErrorUsuarioNoEncontrado("Usuario no encontrado");
        }
        return UsuarioDTO.from(usuario);
    }

    async crearUsuario(data) {
        try {
            const { nombre, password, email, telefono, tipo } = data;


            const passwordHasheada = await bcrypt.hash(password, 10);

            const nuevoUsuario = {
                nombre,
                password: passwordHasheada,
                email,
                telefono,
                tipo,
                fechaAlta: new Date()
            };

            const usuarioGuardado = await this.usuarioRepository.save(nuevoUsuario);

            return UsuarioDTO.from(usuarioGuardado);

        } catch (error) {

            if (error.code === 11000) {

                if (error.keyPattern.email) {
                    throw new mailEnUsoError();
                }
                throw new Error('Un campo único ya está en uso.');
            }

            console.error("Error inesperado al crear usuario:", error);
            throw new Error('Error inesperado al guardar un nuevo usuario');
        }
    }

    async borrarUsuario(usuarioId, currentUserId ,currentUserTipo) {

        if (currentUserId !== usuarioId && currentUserTipo !== TipoUsuario.ADMIN) {
            throw new accesoARecursoAjeno('No puedes borrar a otro usuario, excepto si eres ADMIN.');
        }

        const usuarioBorrado = await this.usuarioRepository.delete (usuarioId);
        return UsuarioDTO.from(usuarioBorrado);
    }

    async loguear(credenciales) {
        const { email, password } = credenciales;

        const usuario = await this.usuarioRepository.findByMail(email);

        if (!usuario) {
            throw new passwordOUsuarioIncorrectoError();
        }

        const passwordCorrecta = await bcrypt.compare(password, usuario.password);

        if (!passwordCorrecta) {
            throw new passwordOUsuarioIncorrectoError();
        }

        const token = jwt.sign(
            {
                id: usuario._id,
                nombre: usuario.nombre,
                email: usuario.email,
                tipo: usuario.tipo
            },
            process.env.JWT_SECRET || 'kiwis',
            { expiresIn: '4h' }
        )

        return {token};
    }

    async cambiarPassword(credenciales, nuevaPassword) {
        const { email, password } = credenciales;

        const usuario = await this.usuarioRepository.findByMail(email);

        if (!usuario) {
            throw new passwordOUsuarioIncorrectoError();
        }

        const passwordCorrecta = await bcrypt.compare(password, usuario.password);

        if (!passwordCorrecta) {
            throw new passwordOUsuarioIncorrectoError();
        }

        usuario.password = await bcrypt.hash(nuevaPassword, 10);

        await this.usuarioRepository.update(usuario);
    }

}

export const usuarioService = new UsuarioService(new UsuarioRepository());