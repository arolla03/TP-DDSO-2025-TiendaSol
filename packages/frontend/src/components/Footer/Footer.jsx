import React from "react";
import { Sun, Scale, Mailbox } from 'lucide-react';

import { Link } from "react-router-dom";

// Asegúrate de que el logo esté accesible. Podrías importarlo como una imagen si es un archivo.
// Por ejemplo: import LogoImage from '../../assets/logo.png';

const Footer = () => {
    const currentYear = new Date().getFullYear();

    return (

        <footer className="w-full bg-yellow-50 border-t border-gray-200 mt-9 py-6 px-4 sm:px-6 lg:px-8">
            <div className="max-w-7xl mx-auto">
                {/* Celu -> grid de 1 columna, sino 3 */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-8 text-center sm:text-left">

                    {/* Sección 1: Logo y Propósito */}
                    <div className="flex flex-col items-center sm:items-start">
                        <div className="flex items-center mb-2">
                            <Sun className="w-10 h-10 text-yellow-600 mr-2" />
                            <h3 className="text-2xl font-bold text-yellow-600">Tienda Sol</h3>
                        </div>
                        <p className="text-gray-700 text-sm leading-relaxed max-w-xs">
                            Tu destino para productos de calidad, con entrega a domicilio.
                        </p>
                    </div>

                    {/* Sección 2: Legal */}
                    <div className="flex flex-col items-center sm:items-start">
                        <div className="flex items-center mb-2">
                            <Scale className="w-8 h-8 text-yellow-600 mr-2" />
                            <h4 className="text-xl font-bold text-yellow-600">Legal</h4>
                        </div>
                        <ul className="space-y-2">
                            <li>
                                <Link to="/terminos" className="text-grey-600 hover:text-grey-800 text-sm transition-colors duration-200">
                                    Términos y Condiciones
                                </Link>
                            </li>
                            <li>
                                <Link to="/privacidad" className="text-grey-600 hover:text-grey-800 text-sm transition-colors duration-200">
                                    Política de Privacidad
                                </Link>
                            </li>
                        
                        </ul>
                    </div>

                    {/* Sección 3: Contacto */}
                    <div className="flex flex-col items-center sm:items-start">
                        <div className="flex items-center mb-2">
                            <Mailbox className="w-8 h-8 text-yellow-600 mr-2" />
                            <h4 className="text-xl font-bold text-yellow-600">Contacto</h4>
                        </div>
                        <ul className="space-y-2">
                            <li>
                                <Link to="/contacto" className="text-grey-600 hover:text-grey-800 text-sm transition-colors duration-200">
                                    Contactanos
                                </Link>
                            </li>
                    
                        </ul>
                    </div>
                </div>

                {/* Derechos de autor */}
                <div className="mt-8 pt-2 border-t border-gray-200 text-center">
                    <p className="text-gray-500 text-sm">
                        &copy; {currentYear} Tienda Sol. Todos los derechos reservados.
                    </p>
                </div>
            </div>
        </footer>
    );
};

export default Footer;