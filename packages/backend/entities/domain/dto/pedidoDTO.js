// entities/domain/dto/pedidoDTO.js
import { ItemPedidoDTO } from "./itemPedidoDTO.js";

export class PedidoDTO {
  constructor({ id, comprador, itemsPedidos, moneda, direccionEntrega, estado, fechaCreacion, historialEstados, total}) {
    this.id = id;
    this.comprador = comprador;
    this.itemsPedidos = itemsPedidos.map(item => {
      if (item instanceof ItemPedidoDTO) {
        return item;
      }
      return ItemPedidoDTO.from(item);
    });
    this.total = total;
    this.moneda = moneda;
    this.direccionEntrega = {
      calle: direccionEntrega.calle,
      numero: direccionEntrega.numero,
      piso: direccionEntrega.piso,
      departamento: direccionEntrega.departamento,
      codigoPostal: direccionEntrega.codigoPostal,
      ciudad: direccionEntrega.ciudad,
      provincia: direccionEntrega.provincia,
      lat: direccionEntrega.lat,
      lon: direccionEntrega.lon
    };
    this.estado = estado;
    this.fechaCreacion = fechaCreacion;
    this.historialEstados = historialEstados.map(historial => ({
      estado: historial.estado,
      fecha: historial.fecha,
      usuario: historial.usuario,
      motivo: historial.motivo
    }));
  }

  static from(pedido) {
    return new PedidoDTO({
      id: pedido._id || pedido.id,
      comprador: pedido.comprador,
      itemsPedidos: pedido.itemsPedidos,
      total: pedido.total,
      moneda: pedido.moneda,
      direccionEntrega: pedido.direccionEntrega,
      estado: pedido.estado,
      fechaCreacion: pedido.fechaCreacion,
      historialEstados: pedido.historialEstados
    });
  }
}