import React, { createContext, useContext, useState, useEffect } from "react";
import { useUsuario } from "./UsuarioContext";

const CarritoContext = createContext();

export const CarritoProvider = ({ children }) => {
    const { usuario } = useUsuario();
    
    const getCarritoKey = () => {
        if (!usuario?.id) return null;
        return `carrito_${usuario.id}`;
    };

    const [carrito, setCarrito] = useState([]);
    const [cargando, setCargando] = useState(true); 

    useEffect(() => {
        const carritoKey = getCarritoKey();
        
        if (!carritoKey) {
            setCarrito([]);
            setCargando(false);
            return;
        }

        const carritoGuardado = localStorage.getItem(carritoKey);
        setCarrito(carritoGuardado ? JSON.parse(carritoGuardado) : []);
        setCargando(false);
    }, [usuario?.id]); 

    useEffect(() => {
        const carritoKey = getCarritoKey();
        
        if (!carritoKey || cargando) return; 

        localStorage.setItem(carritoKey, JSON.stringify(carrito));
    }, [carrito, usuario?.id, cargando]);

    const agregarAlCarrito = (producto) => {
        if (!usuario) {
            console.warn("Debes iniciar sesión para agregar productos al carrito");
            return;
        }

        if (usuario?.tipo === "VENDEDOR") {
            console.warn("Los vendedores no pueden agregar productos al carrito");
            return;
        }

        setCarrito((prev) => {
            const existe = prev.find((p) => p._id === producto._id);

            if (existe) {
                return prev.map((p) =>
                    p._id === producto._id
                        ? { ...p, qty: p.qty + producto.qty }
                        : p
                );
            } else {
                return [...prev, producto];
            }
        });
    };

    const eliminarDelCarrito = (id) => {
        setCarrito((prev) => prev.filter((p) => p._id !== id));
    };

    const vaciarCarrito = () => {
        setCarrito([]);
        const carritoKey = getCarritoKey();
        if (carritoKey) {
            localStorage.removeItem(carritoKey);
        }
    };

    const actualizarCantidad = (id, nuevaCantidad) => {
        setCarrito((prev) =>
            prev.map((p) =>
                p._id === id ? { ...p, qty: nuevaCantidad } : p
            )
        );
    };

    const totalItems = carrito.reduce((acc, p) => acc + p.qty, 0);

    return (
        <CarritoContext.Provider
            value={{
                carrito,
                agregarAlCarrito,
                eliminarDelCarrito,
                vaciarCarrito,
                actualizarCantidad,
                totalItems,
                cargando,
            }}
        >
            {children}
        </CarritoContext.Provider>
    );
};

export const useCarrito = () => useContext(CarritoContext);