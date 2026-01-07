import { Notificacion } from "./Notificacion.js";

export const Idioma = {
    ESPAÑOL: "ESPAÑOL",
    INGLES: "INGLES",
    PORTUGUES: "PORTUGUES",
};

export class FactoryNotificacion {
    idioma = Idioma.ESPAÑOL;

    static mensajesPorEstado = {
        [Idioma.ESPAÑOL]: {
            PENDIENTE: 'El pedido está pendiente.',
            CONFIRMADO: 'El pedido ha sido confirmado.',
            EN_PREPARACION: 'El pedido está en preparación.',
            ENVIADO: 'El pedido ha sido enviado.',
            ENTREGADO: 'El pedido ha sido entregado.',
            CANCELADO: 'El pedido ha sido cancelado.',
        },

        [Idioma.INGLES]: {
            PENDIENTE: 'The order is pending.',
            CONFIRMADO: 'The order has been confirmed.',
            EN_PREPARACION: 'The order is being prepared.',
            ENVIADO: 'The order has been shipped.',
            ENTREGADO: 'The order has been delivered.',
            CANCELADO: 'The order has been canceled.',
        },

        [Idioma.PORTUGUES]: {
            PENDIENTE: 'O pedido está pendente.',
            CONFIRMADO: 'O pedido foi confirmado.',
            EN_PREPARACION: 'O pedido está em preparação.',
            ENVIADO: 'O pedido foi enviado.',
            ENTREGADO: 'O pedido foi entregue.',
            CANCELADO: 'O pedido foi cancelado.',
        },
    };

    crearSegunPedido(pedido) {
        return `ID: ${pedido.id}, ${this.crearSegunEstadoPedido(pedido.estado)}`;
    }

    crearSegunEstadoPedido(estado) {
        const mensajes = FactoryNotificacion.mensajesPorEstado[this.idioma];
        return mensajes?.[estado] || 'Estado desconocido.';
    }

    cambiarIdioma(idioma) {
        if (Object.values(Idioma).includes(idioma)) {
            this.idioma = idioma;
        } else {
            throw new Error(`Idioma no soportado: ${idioma}`);
        }
    }
}
