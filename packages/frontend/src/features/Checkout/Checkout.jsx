import React, { useEffect, useState } from "react";
import { useCarrito } from "../../context/CarritoContext.jsx";
import { CircleCheckBig } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { obtenerUrlImagen } from "../../components/Imagenes/Imagenes.jsx";
import obtenerSimbolo from "../../components/SelectorSimbolosMoneda/SelectorSimbolosMoneda.jsx";
import { crearPedido } from "../../services/Pedido.service";
import { useUsuario } from "../../context/UsuarioContext.js";
import Swal from "sweetalert2";

const TASAS_CAMBIO = {
    "PESO_ARG": 1,
    "DOLAR_USA": 1400,
    "REAL": 250,
};

const convertirAPesos = (precio, monedaOriginal) => {
    const monedaKey = "PESO_ARG";
    const tasa = TASAS_CAMBIO[monedaOriginal] || 1;
    return precio * tasa;
};

const convertirDeXMonedaAPesos = (precioEnPesos, monedaDestino) => {
    const tasa = TASAS_CAMBIO[monedaDestino];
    return precioEnPesos / tasa;
};

const CartItem = ({ item, onUpdateQty, onRemove, monedaSeleccionada }) => {
    const precioEnPesos = convertirAPesos(item.price, item.monedaOriginal);
    const precioConvertido = convertirDeXMonedaAPesos(precioEnPesos, monedaSeleccionada);
    const simboloMoneda = obtenerSimbolo(monedaSeleccionada);

    return (
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between border-b border-gray-200 pb-4 mb-4 gap-4">
            <div className="flex items-start gap-4 w-full sm:w-auto">
                {item.image ? (
                    <img
                        src={item.image}
                        alt={item.title}
                        className="w-20 h-20 sm:w-24 sm:h-24 object-contain rounded-lg border border-gray-200 flex-shrink-0"
                    />
                ) : (
                    <div className="w-20 h-20 sm:w-24 sm:h-24 bg-gray-200 rounded-lg border border-gray-200 flex-shrink-0 flex items-center justify-center">
                        <span className="text-gray-400 text-xs">Sin imagen</span>
                    </div>
                )}
                <div className="flex-1 min-w-0">
                    <p className="font-medium text-gray-800 text-base sm:text-lg">{item.title}</p>
                    {item.currency !== simboloMoneda && (
                        <p className="text-xs text-gray-500">Precio original: {item.currency}{item.price.toLocaleString("es-AR")}</p>
                    )}
                    <button
                        onClick={() => onRemove(item.id)}
                        className="text-blue-500 text-sm hover:underline mt-1"
                    >
                        Eliminar
                    </button>
                </div>
            </div>

            <div className="flex items-center justify-between sm:justify-end gap-3 w-full sm:w-auto">
                <div className="flex items-center border border-gray-300 rounded-lg">
                    <button
                        className="px-2 sm:px-3 py-1 text-gray-600 hover:text-black"
                        onClick={() => onUpdateQty(item.id, item.qty - 1)}
                        disabled={item.qty <= 1}
                    >
                        −
                    </button>
                    <span className="px-2 sm:px-3 select-none text-gray-800">{item.qty}</span>
                    <button
                        className="px-2 sm:px-3 py-1 text-gray-600 hover:text-black"
                        onClick={() => onUpdateQty(item.id, item.qty + 1)}
                        disabled={item.qty >= item.stock}
                    >
                        ＋
                    </button>
                </div>
                <p className="w-20 sm:w-28 text-right font-semibold text-gray-800 text-base sm:text-lg">
                    {simboloMoneda}{(precioConvertido * item.qty).toLocaleString("es-AR", { maximumFractionDigits: 2 })}
                </p>
            </div>
        </div>
    );
};

const CartSection = ({ seller, products, onUpdateQty, onRemove, monedaSeleccionada }) => {
    return (
        <div className="p-4 sm:p-6 mb-4 sm:mb-8 border border-yellow-200 rounded-2xl shadow-md bg-white min-h-[30vh]">
            <h3 className="font-semibold mb-4 sm:mb-6 text-gray-700 text-lg sm:text-xl">
                {seller}
            </h3>
            {products.map((p) => (
                <CartItem
                    key={p.id}
                    item={p}
                    onUpdateQty={onUpdateQty}
                    onRemove={onRemove}
                    monedaSeleccionada={monedaSeleccionada}
                />
            ))}
        </div>
    );
};

const validarCampo = (nombre, valor) => {
    const errores = {
        calle: null,
        altura: null,
        ciudad: null,
        provincia: null,
        pais: null,
        codigoPostal: null
    };
 
    if (nombre === 'calle') {
        if (!valor.trim()) {
            errores.calle = "La calle es obligatoria";
        } else if (valor.trim().length < 3) {
            errores.calle = "La calle debe tener al menos 3 caracteres";
        } else if (!/^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s.,]+$/.test(valor)) {
            errores.calle = "La calle solo puede contener letras, espacios, puntos y comas";
        }
    }

    if (nombre === 'altura') {
        if (!valor.trim()) {
            errores.altura = "La altura es obligatoria";
        } else if (!/^\d+$/.test(valor.trim())) {
            errores.altura = "La altura debe contener solo números";
        } else if (parseInt(valor) <= 0) {
            errores.altura = "La altura debe ser un número positivo";
        } else if (parseInt(valor) > 99999) {
            errores.altura = "La altura parece incorrecta (máximo 99999)";
        }
    }

    if (nombre === 'ciudad') {
        if (!valor.trim()) {
            errores.ciudad = "La ciudad es obligatoria";
        } else if (valor.trim().length < 2) {
            errores.ciudad = "La ciudad debe tener al menos 2 caracteres";
        } else if (!/^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s]+$/.test(valor)) {
            errores.ciudad = "La ciudad solo puede contener letras y espacios";
        }
    }

    if (nombre === 'provincia') {
        if (!valor.trim()) {
            errores.provincia = "La provincia es obligatoria";
        } else if (valor.trim().length < 2) {
            errores.provincia = "La provincia debe tener al menos 2 caracteres";
        } else if (!/^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s]+$/.test(valor)) {
            errores.provincia = "La provincia solo puede contener letras y espacios";
        }
    }

    if (nombre === 'pais') {
        if (!valor.trim()) {
            errores.pais = "El país es obligatorio";
        } else if (valor.trim().length < 2) {
            errores.pais = "El país debe tener al menos 2 caracteres";
        } else if (!/^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s]+$/.test(valor)) {
            errores.pais = "El país solo puede contener letras y espacios";
        }
    }

    if (nombre === 'codigoPostal') {
        if (!valor.trim()) {
            errores.codigoPostal = "El código postal es obligatorio";
        } else if (!/^[a-zA-Z0-9]+$/.test(valor.trim())) {
            errores.codigoPostal = "El código postal solo puede contener letras y números";
        } else if (valor.trim().length < 3 || valor.trim().length > 10) {
            errores.codigoPostal = "El código postal debe tener entre 3 y 10 caracteres";
        }
    }

    return errores[nombre];
};

const validarFormularioCompleto = (direccion) => {
    const errores = {};
    
    Object.keys(direccion).forEach(campo => {
        const error = validarCampo(campo, direccion[campo]);
        if (error) {
            errores[campo] = error;
        }
    });

    return errores;
};


const CampoInput = ({ label, name, value, onChange, error, placeholder, tipo = "texto" }) => {
    const [touched, setTouched] = useState(false);
    
    const mostrarError = touched && error;

    return (
        <div className="flex flex-col">
            <label className="font-semibold text-yellow-900 text-sm mb-1 sm:mb-2">
                {label} *
            </label>
            <input
                type="text"
                name={name}
                value={value}
                onChange={onChange}
                onBlur={() => setTouched(true)}
                placeholder={placeholder}
                className={`rounded-lg border px-3 py-2 text-sm sm:text-base focus:outline-none focus:ring-2 transition-all
                    ${mostrarError 
                        ? 'border-red-500 focus:ring-red-500 bg-red-50' 
                        : 'border-yellow-300 focus:ring-yellow-500'
                    }`}
            />
            {mostrarError && (
                <p className="text-xs text-red-600 mt-1 flex items-center gap-1">
                    <span>⚠</span> {error}
                </p>
            )}
        </div>
    );
};

const OrderSummary = ({ data, onFinalizarCompra, monedaSeleccionada, setMonedaSeleccionada }) => {
    const totalProducts = data.reduce(
        (sum, section) => sum + section.products.length,
        0
    );

    let totalEnPesos = 0;
    data.forEach(section => {
        section.products.forEach(p => {
            const precioEnPesos = convertirAPesos(p.price, p.monedaOriginal);
            totalEnPesos += precioEnPesos * p.qty;
        });
    });

    const totalConvertido = convertirDeXMonedaAPesos(totalEnPesos, monedaSeleccionada);
    const simboloMoneda = obtenerSimbolo(monedaSeleccionada);

    const [cargando, setCargando] = useState(false);
    const [direccionEntrega, setDireccionEntrega] = useState({
        calle: "",
        altura: "",
        ciudad: "",
        provincia: "",
        pais: "",
        codigoPostal: ""
    });
    const [erroresValidacion, setErroresValidacion] = useState({});
    const [errorForm, setErrorForm] = useState(null);

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        
        setDireccionEntrega(prev => ({
            ...prev,
            [name]: value
        }));

        const error = validarCampo(name, value);
        setErroresValidacion(prev => ({
            ...prev,
            [name]: error
        }));
    };

    const handleContinuarCompra = () => {
        setCargando(true);
        setTimeout(() => {
            document.getElementById('my_modal_1').showModal();
            setCargando(false);
        }, 1000);
    };

    const handleFinalizarClick = () => {
        const errores = validarFormularioCompleto(direccionEntrega);
        
        if (Object.keys(errores).length > 0) {
            setErroresValidacion(errores);
            setErrorForm("Por favor, corrige los errores en el formulario antes de continuar");
            return;
        }
        setErrorForm(null);
        document.getElementById('my_modal_1').close();
        onFinalizarCompra(direccionEntrega);
    };

    return (
        <div className="p-4 sm:p-6 border border-gray-200 rounded-2xl shadow-md bg-white w-full lg:w-80 h-fit">
            <h2 className="font-semibold text-base sm:text-lg mb-4">Resumen de compra</h2>
            
            <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                    Mostrar precios en:
                </label>
                <select
                    value={monedaSeleccionada}
                    onChange={(e) => setMonedaSeleccionada(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-yellow-500 focus:border-transparent"
                >
                    <option value="PESO_ARG">Peso Argentino ($)</option>
                    <option value="DOLAR_USA">Dolar (US$)</option>
                    <option value="REAL">Real Brasileño (R$)</option>
                </select>
                <p className="text-xs text-gray-500 mt-1">
                    Tipo de cambio: 1 US$ = $1.400 | 1 R$ = $250
                </p>
            </div>

            <div className="flex justify-between mb-2 text-sm sm:text-base">
                <span>Productos ({totalProducts})</span>
                <span>{simboloMoneda}{totalConvertido.toLocaleString("es-AR", { maximumFractionDigits: 2 })}</span>
            </div>
            
            <div className="flex justify-between mb-2 text-sm sm:text-base">
                <span>Envío</span>
                <span className="text-green-500">Gratis</span>
            </div>
            
            <div className="flex justify-between font-bold text-base sm:text-lg mb-4 pt-2 border-t">
                <span>Total</span>
                <span>{simboloMoneda}{totalConvertido.toLocaleString("es-AR", { maximumFractionDigits: 2 })}</span>
            </div>
            
            <button
                className="btn w-full bg-yellow-500 text-white py-2 sm:py-3 rounded-lg hover:bg-yellow-600 text-sm sm:text-base disabled:bg-gray-400 
                disabled:cursor-not-allowed flex items-center justify-center gap-2"
                onClick={handleContinuarCompra}
                disabled={cargando}
            >
                {cargando ? (
                    <>
                        <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                        Esperando Finalizacion...
                    </>
                ) : (
                    'Continuar compra'
                )}
            </button>

            <dialog id="my_modal_1" className="modal">
                <div className="modal-box w-11/12 max-w-3xl max-h-[90vh] overflow-y-auto p-8 sm:p-6">
                    <h2 className="text-lg sm:text-xl font-bold text-yellow-900 mb-4 sm:mb-6 text-center">
                        Información de entrega
                    </h2>
                    
                    {errorForm && (
                        <div className="mb-4 p-3 bg-red-100 border border-red-400 text-red-700 rounded-lg flex justify-between items-center">
                            <span className="text-sm">{errorForm}</span>
                            <button 
                                onClick={() => setErrorForm(null)} 
                                className="text-red-700 hover:text-red-900 font-bold"
                            >
                                ×
                            </button>
                        </div>
                    )}
                    
                    <div className="space-y-3 sm:space-y-4">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                            <CampoInput
                                label="Calle"
                                name="calle"
                                value={direccionEntrega.calle}
                                onChange={handleInputChange}
                                error={erroresValidacion.calle}
                                placeholder="Ej: Av. Corrientes"
                            />
                            
                            <CampoInput
                                label="Altura"
                                name="altura"
                                value={direccionEntrega.altura}
                                onChange={handleInputChange}
                                error={erroresValidacion.altura}
                                placeholder="Ej: 1234"
                                tipo="numero"
                            />
                            
                            <CampoInput
                                label="Ciudad"
                                name="ciudad"
                                value={direccionEntrega.ciudad}
                                onChange={handleInputChange}
                                error={erroresValidacion.ciudad}
                                placeholder="Ej: CABA"
                            />
                            
                            <CampoInput
                                label="Provincia"
                                name="provincia"
                                value={direccionEntrega.provincia}
                                onChange={handleInputChange}
                                error={erroresValidacion.provincia}
                                placeholder="Ej: Buenos Aires"
                            />
                            
                            <CampoInput
                                label="País"
                                name="pais"
                                value={direccionEntrega.pais}
                                onChange={handleInputChange}
                                error={erroresValidacion.pais}
                                placeholder="Ej: Argentina"
                            />
                            
                            <CampoInput
                                label="Código Postal"
                                name="codigoPostal"
                                value={direccionEntrega.codigoPostal}
                                onChange={handleInputChange}
                                error={erroresValidacion.codigoPostal}
                                placeholder="Ej: 1043"
                            />
                        </div>
                    </div>

                    <div className="modal-action mt-6 sm:mt-8">
                        <div className="w-full flex gap-2 sm:gap-3">
                            <button 
                                type="button"
                                className="flex-1 bg-gray-200 hover:bg-gray-300 text-gray-800 py-2 sm:py-3 rounded-lg transition text-sm sm:text-base font-medium"
                                onClick={() => {
                                    setCargando(false);
                                    setErrorForm(null);
                                    document.getElementById('my_modal_1').close();
                                }}
                            >
                                Cancelar
                            </button>
                            <button 
                                type="button"
                                onClick={handleFinalizarClick}
                                className="flex-1 bg-yellow-500 text-white py-2 sm:py-3 rounded-lg hover:bg-yellow-600 transition text-sm sm:text-base font-medium"
                            >
                                Finalizar
                            </button>
                        </div>
                    </div>
                </div>
            </dialog>
        </div>
    );
};

const Checkout = () => {
    const { carrito, actualizarCantidad, eliminarDelCarrito, vaciarCarrito } = useCarrito();
    const [data, setData] = useState([]);
    const [monedaSeleccionada, setMonedaSeleccionada] = useState("PESO_ARG");
    const navigate = useNavigate();
    const { usuario } = useUsuario();

    const esVendedor = usuario?.tipo === "VENDEDOR";

    useEffect(() => {
    if (esVendedor) {
        Swal.fire({
            title: 'Acceso denegado',
            text: 'Los vendedores no pueden realizar compras',
            icon: 'error',
            confirmButtonColor: '#EAB308'
        }).then(() => {
            navigate('/');
        });
    }
}, [usuario, navigate]);

    const alertaFinalizacionExitosa = () => {
        Swal.fire({
            title: "¡Tu pedido fue generado con éxito! Recibirás una notificación cuando el vendedor confirme el envío",
            icon: "success",
            draggable: true
        });
    };

    useEffect(() => {
        if (carrito.length > 0) {
            const adaptado = [
                {
                    seller: "Tu carrito",
                    products: carrito.map((p) => ({
                        id: p._id,
                        title: p.titulo,
                        image: obtenerUrlImagen(p.fotos?.[0]) || "",
                        price: p.precio,
                        currency: obtenerSimbolo(p.moneda),
                        monedaOriginal: p.moneda || "PESO_ARG", 
                        qty: p.qty,
                        stock: p.stock || 10,
                        vendedorId: p.vendedor?._id || p.vendedor,
                    })),
                },
            ];
            setData(adaptado);
        } else {
            setData([]);
        }
    }, [carrito]);

    const handleUpdateQty = (id, newQty) => {
        actualizarCantidad(id, newQty);
    };

    const handleRemove = (id) => {
        eliminarDelCarrito(id);
    };

    const agruparPorVendedor = (productos) => {
        const grupos = {};
        
        productos.forEach(p => {
            const vendedorId = p.vendedorId || 'sin-vendedor';
            
            if (!grupos[vendedorId]) {
                grupos[vendedorId] = [];
            }
            
            grupos[vendedorId].push({
                productoId: p.id,
                cantidad: p.qty,
                titulo: p.title
            });
        });
        
        return grupos;
    };

    const handleFinalizarCompra = async (direccionEntrega) => {
    try {
        const productos = carrito.map(p => ({
            id: p._id,
            qty: p.qty,
            vendedorId: p.vendedor?._id || p.vendedor,
            title: p.titulo
        }));

        const gruposVendedor = agruparPorVendedor(productos);

        for (const itemsVendedor of Object.values(gruposVendedor)) {
            const pedidoData = {
                itemsPedidos: itemsVendedor,
                moneda: monedaSeleccionada,
                direccionEntrega: direccionEntrega
            };
            
            console.log('Creando pedido:', pedidoData);
            await crearPedido(pedidoData);
        }

        setTimeout(() => {
            alertaFinalizacionExitosa();
        }, 500);

        setTimeout(() => {
            vaciarCarrito();
            navigate("/");
        }, 1500);

    } catch (error) {
        console.error("Error al finalizar compra:", error);
        
        const mensajeError = error.response?.data?.message 
            || error.message 
            || "Ocurrió un problema inesperado";

        const statusCode = error.response?.status;

        Swal.fire({
            title: mensajeError,
            icon: "error",
            confirmButtonColor: '#EAB308'
        });
    }
};

    return (
        <div className="min-h-screen p-4 sm:p-6 lg:p-10 bg-gray-100">
            <div className="max-w-6xl mx-auto flex flex-col lg:flex-row gap-4 sm:gap-6 lg:gap-8">
                <div className="flex-1 w-full">
                    {data.length > 0 ? (
                        data.map((section, i) => (
                            <CartSection
                                key={i}
                                {...section}
                                onUpdateQty={handleUpdateQty}
                                onRemove={handleRemove}
                                monedaSeleccionada={monedaSeleccionada}
                            />
                        ))
                    ) : (
                        <p className="text-center text-gray-600 text-base sm:text-lg">
                            Tu carrito está vacío.
                        </p>
                    )}
                </div>
                <OrderSummary 
                    data={data} 
                    onFinalizarCompra={handleFinalizarCompra}
                    monedaSeleccionada={monedaSeleccionada}
                    setMonedaSeleccionada={setMonedaSeleccionada}
                />
            </div>
        </div>
    );
};

export default Checkout;