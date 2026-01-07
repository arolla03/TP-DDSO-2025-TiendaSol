export class Usuario{
    id
    nombre
    password
    email
    telefono
    tipo
    fechaAlta
    constructor(id, nombre, password, email, telefono, tipo, fechaAlta){

        this.id         = id;
        this.nombre     = nombre;
        this.password = password;
        this.email      = email;
        this.telefono   = telefono;
        this.tipo = tipo;
        this.fechaAlta  = fechaAlta ?? new Date();

    }

}

