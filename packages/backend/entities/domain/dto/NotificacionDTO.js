import { FactoryNotificacion } from "../notificaciones/FactoryNotificacion.js";


export class NotificacionDTO {
    constructor(usuarioId, {id, mensaje, leida, fechaAlta, fechaLectura }) {
        this.usuarioId = usuarioId;
        this.id = id;
        this.mensaje = mensaje;
        this.leida = leida;
        this.fechaAlta = fechaAlta;
        this.fechaLectura = fechaLectura;
    }

    
    static from(usuarioId, notificacion) {
        return new NotificacionDTO(usuarioId, notificacion);
    }
}
