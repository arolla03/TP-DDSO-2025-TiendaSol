export class Notificacion{
    constructor(usuarioDestino, mensaje){
        this.usuarioDestino = usuarioDestino;
        this.mensaje = mensaje;
        this.leida = false;
        this.fechaAlta = new Date();
        this.fechaLeida = null;
    }

    marcarComoLeida(){
        if(!this.leida){
            this.leida = true;
            this.fechaLeida = new Date();
        } else{
            throw new Error("La notificacion ya fue marcada como leida");
        }
    }
}