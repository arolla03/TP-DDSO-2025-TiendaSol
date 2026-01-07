import React from "react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useUsuario } from "../../context/UsuarioContext"
import { loginUsuario } from "../../services/Usuario.service"
import Swal from 'sweetalert2';
import 'sweetalert2/dist/sweetalert2.min.css';

const Login = () => {
    const navigate = useNavigate();
    const { cargarUsuarioDesdeToken } = useUsuario();
    const [loading, setLoading] = useState(false);

    const inicializarCampo = (requerido = true) => ({
        valor: "",
        requerido,
    })

    const inicializarCampos = () => ({
        email: inicializarCampo(),
        password: inicializarCampo(),
    })

    const [campos, setCampos] = useState(inicializarCampos())

    const camposCompletos = Object.values(campos).every(campo =>
        !campo.requerido || campo.valor.length
    )

    const valorDe = (nombreCampo) => campos[nombreCampo].valor

    const setValorDe = (nombreCampo) => (e) => {
        const nuevoValor = e.target.value;
        setCampos({
            ...campos,
            [nombreCampo]: {
                ...campos[nombreCampo],
                valor: nuevoValor
            }
        });
    }

    const esEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(campos.email.valor);

    const correoVacio = campos.email.valor.trim() === "";

    const handleSubmit = async () => {
        if (loading) return;
        
        setLoading(true);

        try {
            const email = valorDe("email");
            const password = valorDe("password");

            const token = await loginUsuario(email, password);

            if (!token) {
                throw new Error("No se recibió token válido");
            }

            cargarUsuarioDesdeToken();
            
            await Swal.fire({
                title: "¡Sesión iniciada!",
                text: "Bienvenido de nuevo.",
                icon: "success",
                confirmButtonText: "Continuar",
                confirmButtonColor: '#EAB308'
            });
            
            navigate("/");

        } catch (err) {
            let mensajeError = "Error al iniciar sesión";
            let tituloError = "Error de autenticación";
            
            if (err.response) {
                const statusCode = err.response.status;
                
                switch (statusCode) {
                    case 400:
                        mensajeError = "Datos inválidos. Verifica tu correo y contraseña.";
                        break;
                    case 401:
                        mensajeError = "Usuario o contraseña incorrectos";
                        break;
                    case 404:
                        mensajeError = "Usuario no encontrado";
                        break;
                    case 500:
                        tituloError = "Error del servidor";
                        mensajeError = "Intenta nuevamente más tarde.";
                        break;
                    default:
                        mensajeError = err.response.data?.message || "Error desconocido";
                }
            } else if (err.request) {
                tituloError = "Error de conexión";
                mensajeError = "No se pudo conectar con el servidor. Verifica tu conexión.";
            } else {
                mensajeError = err.message || "Error inesperado. Intenta nuevamente.";
            }

            await Swal.fire({
                title: tituloError,
                text: mensajeError,
                icon: "error",
                confirmButtonText: "Intentar de nuevo",
                confirmButtonColor: '#EF4444'
            });
            
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex flex-col items-center justify-start bg-gray-100 p-6">
            <h1 className="text-3xl font-bold text-yellow-700 mb-4">Iniciar Sesión</h1>
            <p className="text-yellow-900 mb-8">
                ¡Bienvenido de nuevo! Por favor, ingresá tus credenciales para acceder a tu cuenta y continuar disfrutando de nuestras ofertas exclusivas.
            </p>
            <div className="bg-white p-6 rounded-2xl shadow-md w-full max-w-md">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                    Correo Electrónico
                </label>
                <input
                    value={valorDe("email")}
                    onChange={setValorDe("email")}
                    type="email"
                    className="w-full border border-gray-300 rounded-lg p-2 mb-4 focus:ring-2 focus:ring-yellow-500 focus:border-transparent"
                    placeholder="ejemplo@correo.com"
                    required
                    disabled={loading}
                    autoComplete="email"
                />
                {!esEmail && !correoVacio && (
                    <p className="text-red-500 text-sm mb-2">El correo ingresado no es válido.</p>
                )}

                <label className="block text-sm font-medium text-gray-700 mb-1">
                    Contraseña
                </label>
                <input
                    value={valorDe("password")}
                    onChange={setValorDe("password")}
                    type="password"
                    className="w-full border border-gray-300 rounded-lg p-2 mb-4 focus:ring-2 focus:ring-yellow-500 focus:border-transparent"
                    placeholder="Tu contraseña"
                    required
                    disabled={loading}
                    autoComplete="current-password"
                    onKeyDown={(e) => {
                        if (e.key === 'Enter' && camposCompletos && !loading) {
                            handleSubmit();
                        }
                    }}
                />

                <button 
                    disabled={(!camposCompletos || !esEmail || loading)}
                    type="button"
                    data-cy="login-submit"
                    onClick={handleSubmit}
                    className={`
                        font-semibold py-3 rounded-lg w-full transition-all duration-200 ease-in-out
                        flex items-center justify-center gap-2
                        ${
                        (camposCompletos && esEmail && !loading)
                                ? "bg-yellow-500 hover:bg-yellow-600 text-white hover:shadow-lg transform hover:scale-[1.02]"
                                : "bg-gray-300 text-gray-500 cursor-not-allowed"
                        }
                    `}
                >
                    {loading ? (
                        <>
                            <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                            <span>Iniciando sesión...</span>
                        </>
                    ) : (
                        'Iniciar Sesión'
                    )}
                </button>
            </div>
        </div>
    );
};

export default Login;