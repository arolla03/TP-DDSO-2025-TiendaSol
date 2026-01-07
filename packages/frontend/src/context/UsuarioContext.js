import React, { createContext, useContext, useEffect, useState } from "react";
import { jwtDecode } from "jwt-decode";

const UsuarioContext = createContext();

export const UsuarioProvider = ({ children }) => {
    const [usuario, setUsuario] = useState(null);

    const cargarUsuarioDesdeToken = () => {
        const token = localStorage.getItem("token");
        if (token) {
            try {
                const decoded = jwtDecode(token);
                setUsuario(decoded);
            } catch (error) {
                setUsuario(null);
            }
        } else {
            setUsuario(null);
        }
    };

    useEffect(() => {
        cargarUsuarioDesdeToken();
    }, []);

    const logout = async () => {
        try {
            localStorage.removeItem('token');
            console.log('Sesión cerrada correctamente.');
            window.location.href = '/login';
        } catch (error) {
            console.error('Error al cerrar sesión.', error);
            localStorage.removeItem('token');
        }
    };

    return (
        <UsuarioContext.Provider value={{ usuario, setUsuario, logout, cargarUsuarioDesdeToken }}>
            {children}
        </UsuarioContext.Provider>
    );
}

export function useUsuario() {
    return useContext(UsuarioContext);
}