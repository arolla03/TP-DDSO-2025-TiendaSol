import React from "react";
import { useState } from "react";
import PrecioInput from "../../components/SelectorSimbolosMoneda/PrecioInput.jsx";
import UploadFile from "../../components/subirArchivo/SubirArchivo.jsx";
import Swal from 'sweetalert2';
import 'sweetalert2/dist/sweetalert2.min.css';

const Publicar = () => {
    const [formData, setFormData] = useState({
        titulo: "",
        marca: "",
        descripcion: "",
        categoria: "",
        stock: ""
    });

    const [moneda, setMoneda] = useState("ars");
    const [precio, setPrecio] = useState("");
    const [files, setFiles] = useState([]);
    const [loading, setLoading] = useState(false);

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const mapearMoneda = (codigoMoneda) => {
        const mapeo = {
            "ars": "PESO_ARG",
            "usd": "DOLAR_USA",
            "real": "REAL"
        };
        return mapeo[codigoMoneda] || "PESO_ARG";
    };

    const validarFormulario = () => {
        if (!formData.titulo.trim()) {
            return { valido: false, mensaje: "El nombre del producto es obligatorio" };
        }

        if (formData.titulo.trim().length < 3) {
            return { valido: false, mensaje: "El nombre debe tener al menos 3 caracteres" };
        }

        if (!formData.categoria) {
            return { valido: false, mensaje: "Debe seleccionar una categoría" };
        }

        if (!precio || parseFloat(precio) <= 0) {
            return { valido: false, mensaje: "El precio debe ser mayor a 0" };
        }

        if (files.length === 0) {
            return { valido: false, mensaje: "Debe subir al menos una imagen" };
        }

        if (formData.stock && parseInt(formData.stock) < 1) {
            return { valido: false, mensaje: "El stock debe ser al menos 1" };
        }

        return { valido: true };
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        const validacion = validarFormulario();
        if (!validacion.valido) {
            await Swal.fire({
                title: "Campos incompletos",
                text: validacion.mensaje,
                icon: "warning",
                confirmButtonText: "Entendido",
                confirmButtonColor: '#EAB308'
            });
            return;
        }

        setLoading(true);

        try {
            const token = localStorage.getItem('token');

            if (!token) {
                await Swal.fire({
                    title: "No autenticado",
                    text: "Por favor inicia sesión para publicar productos.",
                    icon: "error",
                    confirmButtonText: "Ir a Login",
                    confirmButtonColor: '#EF4444'
                });
                window.location.href = '/login';
                return;
            }

            const formDataToSend = new FormData();
            
            formDataToSend.append('titulo', formData.titulo.trim());
            formDataToSend.append('descripcion', formData.descripcion.trim() || '');
            formDataToSend.append('precio', parseFloat(precio));
            formDataToSend.append('moneda', mapearMoneda(moneda));
            formDataToSend.append('stock', parseInt(formData.stock) || 1);
            formDataToSend.append('activo', 'true');
            
            const categorias = [{
                nombre: formData.categoria,
                descripcion: formData.marca.trim() || ''
            }];
            formDataToSend.append('categorias', JSON.stringify(categorias));

            files.forEach((file) => {
                formDataToSend.append('fotos', file);
            });

            const response = await fetch('https://ddsogrupo8-1-0.onrender.com/productos', {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`
                },
                body: formDataToSend
            });

            const data = await response.json();

            if (!response.ok) {
                let mensajeError = "No se pudo publicar el producto";
                
                if (response.status === 400) {
                    mensajeError = data.mensaje || data.message || "Datos inválidos. Revisa el formulario.";
                } else if (response.status === 401) {
                    mensajeError = "Tu sesión expiró. Inicia sesión nuevamente.";
                } else if (response.status === 403) {
                    mensajeError = "No tienes permisos para publicar productos.";
                } else if (response.status === 413) {
                    mensajeError = "Las imágenes son muy pesadas. Intenta con archivos más pequeños.";
                } else if (response.status === 500) {
                    mensajeError = "Error del servidor. Intenta nuevamente más tarde.";
                } else {
                    mensajeError = data.mensaje || data.message || "Error desconocido";
                }

                throw new Error(mensajeError);
            }
            
            await Swal.fire({
                title: "¡Producto publicado!",
                text: "Tu producto se ha publicado correctamente.",
                icon: "success",
                confirmButtonText: "Continuar",
                confirmButtonColor: '#EAB308'
            });
            
            setFormData({
                titulo: "",
                marca: "",
                descripcion: "",
                categoria: "",
                stock: ""
            });
            setPrecio("");
            setFiles([]);
            setMoneda("ars");

        } catch (err) {
            await Swal.fire({
                title: "Error al publicar",
                text: err.message || "Ocurrió un error inesperado. Intenta nuevamente.",
                icon: "error",
                confirmButtonText: "Intentar de nuevo",
                confirmButtonColor: '#EF4444'
            });
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex flex-col items-center bg-gray-100 p-6">
            <div className="w-full max-w-3xl bg-white rounded-2xl shadow-lg p-6 md:p-10">
                <h1 className="text-3xl font-bold text-yellow-600 mb-6 text-center">
                    Publicar Producto
                </h1>

                <div className="space-y-6">
                    <div className="flex flex-col">
                        <label className="font-semibold text-yellow-900 mb-2">
                            Nombre del producto *
                        </label>
                        <input
                            type="text"
                            name="titulo"
                            value={formData.titulo}
                            onChange={handleInputChange}
                            placeholder="Ingrese el nombre del producto"
                            disabled={loading}
                            className="rounded-lg border border-yellow-300 px-4 py-2 focus:outline-none focus:ring-2 focus:ring-yellow-500 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                        />
                    </div>

                    <div className="flex flex-col">
                        <label className="font-semibold text-yellow-900 mb-2">
                            Marca del producto
                        </label>
                        <input
                            type="text"
                            name="marca"
                            value={formData.marca}
                            onChange={handleInputChange}
                            placeholder="Ingrese la marca del producto"
                            disabled={loading}
                            className="rounded-lg border border-yellow-300 px-4 py-2 focus:outline-none focus:ring-2 focus:ring-yellow-500 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                        />
                    </div>

                    <div className="flex flex-col">
                        <label className="font-semibold text-yellow-900 mb-2">
                            Descripción del producto
                        </label>
                        <textarea
                            name="descripcion"
                            value={formData.descripcion}
                            onChange={handleInputChange}
                            rows={3}
                            placeholder="Ingrese una breve descripción"
                            disabled={loading}
                            className="rounded-lg border border-yellow-300 px-4 py-2 focus:outline-none focus:border-2 focus:border-yellow-500 transition-all resize-none disabled:opacity-50 disabled:cursor-not-allowed"
                        />
                    </div>

                    <div className="flex flex-col">
                        <label className="font-semibold text-yellow-900 mb-2">
                            Categoría del producto *
                        </label>
                        <select
                            name="categoria"
                            value={formData.categoria}
                            onChange={handleInputChange}
                            aria-label="Seleccionar categoría"
                            disabled={loading}
                            className="rounded-lg border border-yellow-300 px-4 py-2 focus:outline-none focus:ring-2 focus:ring-yellow-500 transition-all bg-white disabled:opacity-50 disabled:cursor-not-allowed"
                            data-cy="categoria-menu"
                        >
                            <option value="">Seleccione la categoría</option>
                            <option value="Tecnologia">Tecnologia</option>
                            <option value="Automoviles">Automoviles</option>
                            <option value="Vestimento">Vestimenta</option>
                            <option value="Libros">Libros</option>
                            <option value="Maquillaje">Maquillaje</option>
                            <option value="Decoracion">Decoracion</option>
                            <option value="Utilidades">Utilidades</option>
                            <option value="Audio">Audio</option>
                            <option value="varios">Varios</option>
                        </select>
                    </div>

                    <div className="flex flex-col">
                        <label className="font-semibold text-yellow-900 mb-2">
                            Stock disponible
                        </label>
                        <input
                            type="number"
                            name="stock"
                            value={formData.stock}
                            onChange={handleInputChange}
                            min="1"
                            placeholder="Cantidad disponible (por defecto: 1)"
                            disabled={loading}
                            className="rounded-lg border border-yellow-300 px-4 py-2 focus:outline-none focus:ring-2 focus:ring-yellow-500 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                        />
                    </div>

                    <PrecioInput 
                        moneda={moneda} 
                        setMoneda={setMoneda}
                        precio={precio}
                        setPrecio={setPrecio}
                        disabled={loading}
                    />

                    <UploadFile 
                        files={files} 
                        setFiles={setFiles}
                        disabled={loading}
                    />

                    <div className="flex justify-center" data-cy="publicar-final-boton">
                        <button
                            onClick={handleSubmit}
                            disabled={loading}
                            className="bg-yellow-500 hover:bg-yellow-600 text-white font-semibold px-10 py-3 rounded-xl shadow-md transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                        >
                            {loading ? (
                                <>
                                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                                    <span>Publicando...</span>
                                </>
                            ) : (
                                'Publicar'
                            )}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Publicar;