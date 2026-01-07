import React from "react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useUsuario } from "../../context/UsuarioContext";
import { registrarUsuario } from "../../services/Usuario.service";
import Swal from "sweetalert2";
import 'sweetalert2/dist/sweetalert2.min.css';

const Registro = () => {

const navigate = useNavigate();
const { setUsuario } = useUsuario();
const [loading, setLoading] = useState(false);
const [err, setError] = useState(null);


    const inicializarCampo = (requerido = true) => ({
        valor: "",
        requerido,
    })

    const inicializarCampos = () => ({
        tipo: inicializarCampo(),
        nombre: inicializarCampo(),
        email: inicializarCampo(),
        telefono: inicializarCampo(false),
        password: inicializarCampo(),
        repetirPassword: inicializarCampo(),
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

    const tieneTipo = campos.tipo.valor !== ""

    const esEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(campos.email.valor);

    const correoVacio = campos.email.valor.trim() === "";

    const telefonoValido = (campos.telefono.valor.trim() === "") || /^[+\d]?(?:[\d\s-]{6,15})$/.test(campos.telefono.valor);

    const passwordsCoinciden = campos.password.valor === campos.repetirPassword.valor;

    const botonDeshabilitado =
        !camposCompletos ||
        !tieneTipo ||
        !esEmail ||
        !telefonoValido ||
        !passwordsCoinciden ||
        loading;

    const handleSubmit = async (event) => {
        event.preventDefault();

        if (loading) return;

        setLoading(true);
        setError(null);

        if (!tieneTipo) {
            setError("Debes seleccionar un tipo de usuario.");
            return;
        }

        if (!esEmail) {
            setError("El correo electrónico ingresado no es válido.")
        }

        if (!telefonoValido) {
            setError("El número telefónico ingresado no es válido.")
        }

        if (!passwordsCoinciden) {
            setError("Las contraseñas no coinciden.");
            return;
        }

        try {
            const nombre = valorDe("nombre");
            const email = valorDe("email");
            const password = valorDe("password");
            const telefono = valorDe("telefono");
            const tipo = valorDe("tipo");

            const data = await registrarUsuario(nombre, email, password, telefono, tipo);

            setUsuario(data.usuario || { nombre, email, tipo });

            await Swal.fire({
                title: "¡Registrado exitosamente!",
                text: `Bienvenido a Tienda Sol, ${nombre}!`,
                icon: "success",
                confirmButtonText: "Continuar",
                confirmButtonColor: '#EAB308'
            });

            navigate("/");

        } catch (err) {
            let mensajeError = "Error al registrarse";
            let tituloError = "Error de registro"

            if (err.response) {
                const statusCode = err.response.status;

                switch (statusCode) {
                    case 400:
                        mensajeError = "Datos inválidos. Verificá la información ingresada.";
                        break;
                    case 409:
                        mensajeError = "Ya existe una cuenta con este nombre de usuario / correo electrónico.";
                        break;
                    case 500:
                        mensajeError = "No pudimos completar el registro. Intenta nuevamente más tarde.";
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
    
        <form
          onSubmit={handleSubmit}
          className="bg-white p-6 rounded-2xl shadow-md w-full max-w-md"
        >
            <h2 className="text-3xl font-bold text-yellow-700 mb-4 flex-auto">Creá tu cuenta y empezá a comprar tus productos favoritos.</h2>
            <p className="text-yellow-900 mb-8">
                Completa los siguientes datos para registrarte en Tienda Sol.
            </p>
            <label className="block text-sm font-medium text-gray-700 mb-1">
                Tipo de Usuario
            </label>
            <select
                value={valorDe("tipo")}
                onChange={setValorDe("tipo")}
                className="w-full border border-gray-300 rounded-lg p-2 mb-4"
                required
            >
                <option value="">Seleccionar tipo...</option>
                <option value="COMPRADOR">Comprador</option>
                <option value="VENDEDOR">Vendedor</option>
                <option value="ADMIN">Admin</option>
            </select>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Nombre
            </label>
            <input
              value={valorDe("nombre")}
              onChange={setValorDe("nombre")}
              type="text"
              className="w-full border border-gray-300 rounded-lg p-2 mb-4"
              placeholder="Tu nombre"
              required
            />
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Correo Electrónico
            </label>
            <input
              value={valorDe("email")}
              onChange={setValorDe("email")}
              type="email"
              className="w-full border border-gray-300 rounded-lg p-2 mb-4"
              placeholder="ejemplo@correo.com"
              required
            />
            {!esEmail && !correoVacio && (
                <p className="text-red-500 text-sm mb-2">El correo ingresado no es válido.</p>
            )}
            <label className="block text-sm font-medium text-gray-700 mb-1">
                Número de Teléfono
            </label>
            <input
                value={valorDe("telefono")}
                onChange={setValorDe("telefono")}
                type="tel"
                className="w-full border border-gray-300 rounded-lg p-2 mb-4"
                placeholder="+54"
                pattern="\+?\d{10,15}"
            />
            {!telefonoValido && (
                <p className="text-red-500 text-sm mb-2">El número telefónico ingresado no es válido.</p>
            )}

            <label className="block text-sm font-medium text-gray-700 mb-1">
                Contraseña
            </label>
            <input
                value={valorDe("password")}
                onChange={setValorDe("password")}
                type="password"
                className="w-full border border-gray-300 rounded-lg p-2 mb-4"
                placeholder="Tu contraseña"
                required
            />
            <label className="block text-sm font-medium text-gray-700 mb-1">
                Repetir contraseña
            </label>
            <input
                value={valorDe("repetirPassword")}
                onChange={setValorDe("repetirPassword")}
                type="password"
                className="w-full border border-gray-300 rounded-lg p-2 mb-4"
                placeholder=""
                required
            />
            {!passwordsCoinciden && campos.repetirPassword.valor.length > 0 && (
              <p className="text-red-500 text-sm mb-2">Las contraseñas no coinciden.</p>
            )}

            <button disabled={botonDeshabilitado}
              type="submit"
              className={`
                font-semibold py-2 rounded-lg w-4/5 mx-auto block transition-colors duration-200 ease-in-out
                ${
                  botonDeshabilitado
                    ? "bg-gray-300 text-gray-500 cursor-not-allowed"
                    : "bg-yellow-500 hover:bg-yellow-600 text-white"
                }
              `}
            >
                {loading ? "Registrando..." : "Registrarse"}
            </button>

        </form>
    </div>
  );
};

export default Registro;

