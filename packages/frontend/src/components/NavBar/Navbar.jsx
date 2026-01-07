import React, { useState, useEffect } from 'react';
import { Sun, ShoppingCart, Home, Package, Mail, Menu, X, User, LogIn, LogOut, Settings, Tags, UserPlus, Bell, BellRing, History, Search, ArrowDownFromLine, ArrowUpFromLine } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useCarrito } from "../../context/CarritoContext.jsx";
import { useUsuario } from "../../context/UsuarioContext";
import notificacionService from '../../services/Notificacion.service.js';


const Navbar = () => {
  const { usuario, logout } = useUsuario();
  const [isOpen, setIsOpen] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const { carrito } = useCarrito();
  const totalItems = carrito.reduce((acc, p) => acc + p.qty, 0);
  const [notificaciones, setNotificaciones] = useState([]);
  const isLoggedIn = !!usuario;

  useEffect(() => {
    const cargarNotificaciones = async () => {
      if (isLoggedIn && usuario?._id) {
        try {
          const data = await notificacionService.obtenerNotificaciones(usuario._id, "todas");
          setNotificaciones(data);
        } catch (error) {
          console.error("No se pudieron cargar las notificaciones:", error);
          setNotificaciones([]);
        }
      } else {
        setNotificaciones([]);
      }
    };

    cargarNotificaciones(); 

    const intervalId = setInterval(cargarNotificaciones, 60000);
  
    return () => clearInterval(intervalId);

  }, [isLoggedIn, usuario]);

  const tieneNoLeidas = notificaciones.some(n => !n.leida);
  const numNoLeidas = notificaciones.filter(n => !n.leida).length;

  const opcionesPorTipo = {
    COMPRADOR: [
      {
        to: '/notificaciones',icon: tieneNoLeidas ? <BellRing className="w-5 h-5 text-yellow-600" /> : <Bell className="w-5 h-5" />,label: 'Notificaciones'
      }
       ],
    VENDEDOR: [
      { to: '/pedidos', icon: <Package className="w-5 h-5" />, label: 'Ver Pedidos' },
      { to: '/mis-productos', icon: <Tags className="w-5 h-5" />, label: 'Mis productos' },
      { to: '/publicar', icon: <ArrowUpFromLine className="w-5 h-5" />, label: 'Publicar' }, 
      {to: '/notificaciones', icon: tieneNoLeidas ? <BellRing className="w-5 h-5 text-yellow-600" /> : <Bell className="w-5 h-5" />,label: 'Notificaciones'}
    ],
    ADMIN: [
      { to: '/admin/usuarios', icon: <Search className="w-5 h-5" />, label: 'Buscar usuarios' },
    ],
  };

  const opcionesUsuario = usuario?.tipo ? opcionesPorTipo[usuario.tipo] || [] : [];

  return (
    <nav className="bg-amber-50 text-gray-800 shadow-md border-b border-amber-200">
      <div className="flex justify-between p-4 items-center">
       
        <div className="flex items-center gap-2">
          <Link to="/" className="flex items-center gap-2">
            <Sun className="w-8 h-8 text-yellow-600" />
            <h1 className="text-2xl md:text-3xl font-bold">Tienda Sol</h1>
          </Link>
        </div>

        
        <div className="hidden md:flex justify-between space-x-8 text-xl">
          <Link to="/" className="flex items-center gap-2 hover:text-yellow-600 transition-colors">
            <Home className="w-5 h-5" />
            <span>Inicio</span>
          </Link>
          <Link to="/productos" className="flex items-center gap-2 hover:text-yellow-600 transition-colors">
            <Package className="w-5 h-5" />
            <span>Productos</span>
          </Link>

         
          {isLoggedIn && opcionesUsuario
            .filter(op => op.label !== "Publicar")
            .map((op, i) => (
              <Link key={i} to={op.to} className="flex items-center gap-2 hover:text-yellow-600 transition-colors">
                {op.icon}
                <span>{op.label}</span>
              </Link>
            ))}

          {usuario?.tipo !== 'VENDEDOR' && (
            <Link to="/contacto" className="flex items-center gap-2 hover:text-yellow-600 transition-colors">
              <Mail className="w-5 h-5" />
              <span>Contacto</span>
            </Link>
          )}
        </div>

     
        <div className="hidden md:flex items-center gap-4">
         
          {usuario?.tipo === 'VENDEDOR' && (
            <Link to="/publicar" data-cy="publicar-link-navbar">
              <button className="bg-yellow-400 px-4 py-2 rounded-lg hover:bg-yellow-500 flex items-center gap-2 transition-colors border border-yellow-600">
                <ArrowUpFromLine className="w-5 h-5" />
                Publicar
              </button>
            </Link>
          )}


          {isLoggedIn && usuario?.tipo !== 'VENDEDOR' && (
            <Link to="/carrito" className="relative">
              <button className="bg-yellow-400 px-4 py-2 rounded-lg hover:bg-yellow-500 flex items-center gap-2 transition-colors border border-yellow-600">
                <ShoppingCart className="w-5 h-5" />
                Carrito
              </button>
              {totalItems > 0 && (
                <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center">
                  {totalItems}
                </span>
              )}
            </Link>
          )}

          
          <div className="relative">
            <button
              onClick={() => setShowUserMenu(!showUserMenu)}
              className="flex items-center gap-1 hover:bg-amber-100 p-2 rounded-full transition-colors"
            >
              {isLoggedIn ? (
                <div className="w-10 h-10 rounded-full bg-yellow-500 flex items-center justify-center border-2 border-yellow-600 text-white font-bold uppercase">
                  {usuario.nombre?.[0] || "U"}
                </div>
              ) : (
                <div className="w-10 h-10 rounded-full bg-gray-300 flex items-center justify-center border-2 border-gray-400">
                  <User className="w-6 h-6 text-gray-600" />
                </div>
              )}
            </button>

           
            {showUserMenu && (
              <div className="absolute right-0 mt-2 w-56 bg-white rounded-lg shadow-lg border border-amber-200 py-2 z-50">
                {isLoggedIn ? (
                  <>
                    <div className="px-4 py-2 border-b border-gray-200">
                      <p className="text-sm font-semibold">{usuario.nombre}</p>
                      <p className="text-xs text-gray-500">{usuario.email}</p>
                      <p className="text-xs text-gray-400 italic">{usuario.tipo}</p>
                    </div>
                      {usuario?.tipo === 'COMPRADOR' && (
                          <Link
                              to="/historial-compras"
                              className="w-full px-4 py-2 text-left hover:bg-amber-50 flex items-center gap-2 transition-colors"
                          >
                              <History className="w-4 h-4" />
                              <span>Historial de compras</span>
                          </Link>
                      )}

                      {usuario?.tipo === 'VENDEDOR' && (
                          <Link
                              to="/historial-compras"
                              className="w-full px-4 py-2 text-left hover:bg-amber-50 flex items-center gap-2 transition-colors"
                          >
                              <History className="w-4 h-4" />
                              <span>Historial de ventas</span>
                          </Link>
                      )}
                    <button
                      onClick={() => { logout(); setShowUserMenu(false); }}
                      className="w-full px-4 py-2 text-left hover:bg-amber-50 flex items-center gap-2 text-red-600 transition-colors"
                    >
                      <LogOut className="w-4 h-4" />
                      <span>Cerrar sesión</span>
                    </button>
                  </>
                ) : (
                  <>
                    <Link to="/login" className="w-full px-4 py-2 text-left hover:bg-amber-50 flex items-center gap-2 transition-colors">
                      <LogIn className="w-4 h-4" />
                      <span>Iniciar sesión</span>
                    </Link>
                    <Link to="/registro" className="w-full px-4 py-2 text-left hover:bg-amber-50 flex items-center gap-2 transition-colors">
                      <UserPlus className="w-4 h-4" />
                      <span>Registrarse</span>
                    </Link>
                  </>
                )}
              </div>
            )}
          </div>
        </div>

        
        <div className="flex md:hidden items-center gap-2">
          <div className="relative">
            <button onClick={() => setShowUserMenu(!showUserMenu)}>
              {isLoggedIn ? (
                <div className="w-9 h-9 rounded-full bg-yellow-500 flex items-center justify-center border-2 border-yellow-600 text-white font-bold text-sm">
                  {usuario.nombre?.[0] || "U"}
                </div>
              ) : (
                <div className="w-9 h-9 rounded-full bg-gray-300 flex items-center justify-center border-2 border-gray-400">
                  <User className="w-5 h-5 text-gray-600" />
                </div>
              )}
            </button>
            {showUserMenu && (
              <div className="absolute right-0 mt-2 w-56 bg-white rounded-lg shadow-lg border border-amber-200 py-2 z-50">
                {isLoggedIn ? (
                  <>
                    <div className="px-4 py-2 border-b border-gray-200">
                      <p className="text-sm font-semibold">{usuario.nombre}</p>
                      <p className="text-xs text-gray-500">{usuario.email}</p>
                      <p className="text-xs text-gray-400 italic">{usuario.tipo}</p>
                    </div>
                      {usuario?.tipo === 'COMPRADOR' && (
                          <Link
                              to="/historial-compras"
                              onClick={() => setShowUserMenu(false)}
                              className="w-full px-4 py-2 text-left hover:bg-amber-50 flex items-center gap-2 transition-colors"
                          >
                              <History className="w-4 h-4" />
                              <span>Historial de compras</span>
                          </Link>
                      )}

                      {usuario?.tipo === 'VENDEDOR' && (
                          <Link
                              to="/historial-compras"
                              onClick={() => setShowUserMenu(false)}
                              className="w-full px-4 py-2 text-left hover:bg-amber-50 flex items-center gap-2 transition-colors"
                          >
                              <History className="w-4 h-4" />
                              <span>Historial de ventas</span>
                          </Link>
                      )}
                    <button
                      onClick={() => { logout(); setShowUserMenu(false); }}
                      className="w-full px-4 py-2 text-left hover:bg-amber-50 flex items-center gap-2 text-red-600 transition-colors"
                    >
                      <LogOut className="w-4 h-4" />
                      <span>Cerrar sesión</span>
                    </button>
                  </>
                ) : (
                  <>
                    <Link 
                      to="/login" 
                      onClick={() => setShowUserMenu(false)}
                      className="w-full px-4 py-2 text-left hover:bg-amber-50 flex items-center gap-2 transition-colors"
                    >
                      <LogIn className="w-4 h-4" />
                      <span>Iniciar sesión</span>
                    </Link>
                    <Link 
                      to="/registro" 
                      onClick={() => setShowUserMenu(false)}
                      className="w-full px-4 py-2 text-left hover:bg-amber-50 flex items-center gap-2 transition-colors"
                    >
                      <UserPlus className="w-4 h-4" />
                      <span>Registrarse</span>
                    </Link>
                  </>
                )}
              </div>
            )}
          </div>

          
          {usuario?.tipo === 'VENDEDOR' && (
            <Link to="/publicar" data-cy="publicar-link-colapsable">
              <button className="bg-yellow-400 p-2 rounded-lg hover:bg-yellow-500 transition-colors border border-yellow-600">
                <ArrowDownFromLine className="w-5 h-5" />
              </button>
            </Link>
          )}

          {isLoggedIn && usuario?.tipo !== 'VENDEDOR' && (
            <Link to="/carrito">
              <button className="bg-yellow-400 p-2 rounded-lg hover:bg-yellow-500 transition-colors">
                <ShoppingCart className="w-5 h-5" />
              </button>
            </Link>
          )}

          <button onClick={() => setIsOpen(!isOpen)} className="p-2 hover:bg-amber-100 rounded-lg transition-colors">
            {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

     
      {isOpen && (
        <div className="md:hidden border-t border-amber-200 bg-amber-50">
          <div className="flex flex-col p-4 space-y-4">
            <Link to="/" onClick={() => setIsOpen(false)} className="flex items-center gap-3 hover:text-yellow-600 transition-colors text-lg p-2 hover:bg-amber-100 rounded-lg">
              <Home className="w-5 h-5" />
              <span>Inicio</span>
            </Link>
            <Link to="/productos" onClick={() => setIsOpen(false)} className="flex items-center gap-3 hover:text-yellow-600 transition-colors text-lg p-2 hover:bg-amber-100 rounded-lg">
              <Package className="w-5 h-5" />
              <span>Productos</span>
            </Link>

            {isLoggedIn && opcionesUsuario
              .filter(op => op.label !== "Publicar")
              .map((op, i) => (
                <Link key={i} to={op.to} onClick={() => setIsOpen(false)} className="flex items-center gap-3 hover:text-yellow-600 transition-colors text-lg p-2 hover:bg-amber-100 rounded-lg">
                  {op.icon}
                  <span>{op.label}</span>
                </Link>
              ))}
            {isLoggedIn && usuario?.tipo !== 'VENDEDOR' && (
              <Link to="/contacto" onClick={() => setIsOpen(false)} className="flex items-center gap-3 hover:text-yellow-600 transition-colors text-lg p-2 hover:bg-amber-100 rounded-lg">
                <Mail className="w-5 h-5" />
                <span>Contacto</span>
              </Link>
            )}
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;