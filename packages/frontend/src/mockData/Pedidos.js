export const pedidosMockeados = [
  {
    comprador: "507f1f77bcf86cd799439011", 
    itemsPedidos: [
      {
        producto: "507f1f77bcf86cd799439001",
        cantidad: 1,
        precioUnitario: 89999
      },
      {
        producto: "507f1f77bcf86cd799439001",
        cantidad: 1,
        precioUnitario: 89999
      },
      {
        producto: "507f1f77bcf86cd799439001",
        cantidad: 1,
        precioUnitario: 89999
      },
      {
        producto: "507f1f77bcf86cd799439001",
        cantidad: 1,
        precioUnitario: 89999
      },
      {
        producto: "507f1f77bcf86cd799439002",
        cantidad: 2,
        precioUnitario: 25999
      }
    ],
    total: 141997, 
    moneda: "PESO_ARG",
    direccionEntrega: {
      calle: "Av. Corrientes",
      altura: "1234",
      piso: "5",
      departamento: "B",
      codigoPostal: "C1043",
      ciudad: "Buenos Aires",
      provincia: "Buenos Aires",
      pais: "Argentina",
      lat: -34.6037,
      lon: -58.3816
    },
    estado: "CONFIRMADO",
    fechaCreacion: new Date("2025-11-10T10:30:00"),
    historialEstados: [
      {
        fecha: new Date("2025-11-10T10:30:00"),
        estado: "PENDIENTE",
        usuario: "507f1f77bcf86cd799439011",
        motivo: "Pedido creado"
      },
      {
        fecha: new Date("2025-11-10T11:15:00"),
        estado: "CONFIRMADO",
        usuario: "507f1f77bcf86cd799439020",
        motivo: "Pago verificado"
      }
    ]
  },
  {
    comprador: "507f1f77bcf86cd799439012",
    itemsPedidos: [
      {
        producto: "507f1f77bcf86cd799439013",
        cantidad: 1,
        precioUnitario: 349999
      },
      {
        producto: "507f1f77bcf86cd799439016",
        cantidad: 1,
        precioUnitario: 35999
      }
    ],
    total: 385998, // Laptop + Disco SSD
    moneda: "PESO_ARG",
    direccionEntrega: {
      calle: "Calle Falsa",
      altura: "123",
      codigoPostal: "1636",
      ciudad: "Olivos",
      provincia: "Buenos Aires",
      pais: "Argentina",
      lat: -34.5089,
      lon: -58.4958
    },
    estado: "EN_PREPARACION",
    fechaCreacion: new Date("2025-11-11T14:20:00"),
    historialEstados: [
      {
        fecha: new Date("2025-11-11T14:20:00"),
        estado: "PENDIENTE",
        usuario: "507f1f77bcf86cd799439012",
        motivo: "Pedido creado"
      },
      {
        fecha: new Date("2025-11-11T14:45:00"),
        estado: "CONFIRMADO",
        usuario: "507f1f77bcf86cd799439020",
        motivo: "Pago aprobado"
      },
      {
        fecha: new Date("2025-11-11T16:00:00"),
        estado: "EN_PREPARACION",
        usuario: "507f1f77bcf86cd799439021",
        motivo: "Orden enviada a depósito"
      }
    ]
  },
  {
    comprador: "507f1f77bcf86cd799439013",
    itemsPedidos: [
      {
        producto: "507f1f77bcf86cd799439006",
        cantidad: 1,
        precioUnitario: 125999
      },
      {
        producto: "507f1f77bcf86cd799439004",
        cantidad: 1,
        precioUnitario: 32999
      }
    ],
    total: 158998, 
    moneda: "PESO_ARG",
    direccionEntrega: {
      calle: "San Martín",
      altura: "5678",
      piso: "2",
      departamento: "A",
      codigoPostal: "5000",
      ciudad: "Córdoba",
      provincia: "Córdoba",
      pais: "Argentina",
      lat: -31.4201,
      lon: -64.1888
    },
    estado: "ENTREGADO",
    fechaCreacion: new Date("2025-11-08T09:00:00"),
    historialEstados: [
      {
        fecha: new Date("2025-11-08T09:00:00"),
        estado: "PENDIENTE",
        usuario: "507f1f77bcf86cd799439013",
        motivo: "Pedido creado"
      },
      {
        fecha: new Date("2025-11-08T09:30:00"),
        estado: "CONFIRMADO",
        usuario: "507f1f77bcf86cd799439020",
        motivo: "Pago confirmado"
      },
      {
        fecha: new Date("2025-11-08T12:00:00"),
        estado: "EN_PREPARACION",
        usuario: "507f1f77bcf86cd799439021",
        motivo: "Preparando envío"
      },
      {
        fecha: new Date("2025-11-09T08:00:00"),
        estado: "ENVIADO",
        usuario: "507f1f77bcf86cd799439021",
        motivo: "Enviado con correo Andreani - Tracking: AN123456789"
      },
      {
        fecha: new Date("2025-11-10T15:30:00"),
        estado: "ENTREGADO",
        usuario: "507f1f77bcf86cd799439021",
        motivo: "Entregado y firmado por cliente"
      }
    ]
  }
];