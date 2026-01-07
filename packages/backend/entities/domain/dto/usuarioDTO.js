export class UsuarioDTO {
    constructor({id, nombre, email, telefono, tipo, fechaAlta}) {
        this.id         = id;
        this.nombre     = nombre;
        this.email      = email;
        this.telefono   = telefono;
        this.tipo = tipo;
        this.fechaAlta  = new Date();
    }

    static from(usuario) {
        return new UsuarioDTO({
            id: usuario._id || usuario.id,
            nombre: usuario.nombre,
            email: usuario.email,
            telefono: usuario.telefono,
            tipo: usuario.tipo,
            fechaAlta: usuario.fechaAlta
        })
    }


}