import React, { useState, useEffect } from "react";
import cors from "cors";
import { jwtDecode } from "jwt-decode";
import "./App.css";
import Navbar from "./components/NavBar/Navbar.jsx";
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Home from "./features/Home/Home.jsx";
import Productos from "./features/Productos/Productos.jsx";
import Contacto from "./features/Contacto/Contacto.jsx";
import Carrito from "./features/Carrito/Carrito.jsx";
import Publicar from "./features/Publicar/Publicar.jsx"
import Checkout from "./features/Checkout/Checkout.jsx"
import DetalleProducto from "./features/Productos/DetalleProducto.jsx";
import MisProductos from "./features/Productos/MisProductos.jsx"
import Registro from "./features/Registro/Registro.jsx";
import Login from "./features/Login/Login.jsx";
import Notificaciones from "./features/Notificaciones/Notificaciones.jsx";
import Footer from "./components/Footer/Footer.jsx"
import Pedidos from "./features/Pedidos/Pedidos.jsx";


function App() {

  const [usuario, setUsuario] = useState(null);

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (token) {
      try {
        const decoded = jwtDecode(token);
        setUsuario(decoded);
      } catch (e) {
        console.error("Token inválido:", e);
      }
    }
  }, []);


  return (
<>

    <Navbar />
    <Routes className="pt-16">
      <Route path="/" element={<Home />} />
      <Route path="/productos" element={<Productos />} />
      <Route path="/contacto" element={<Contacto />} />
      <Route path="/carrito" element={<Carrito />} />
      <Route path="/publicar" element={<Publicar />} />
      <Route path="/checkout" element={<Checkout />} />
      <Route path="/productos/:id" element={<DetalleProducto />} />
      <Route path="/mis-productos" element={<MisProductos />} />
      <Route path="/login" element={<Login />} />
      <Route path="/registro" element={<Registro />} />
      <Route path="/notificaciones" element={<Notificaciones />} />
      <Route path="/pedidos" element={<Pedidos />} />
      <Route path="/historial-compras" element={<Pedidos />} />
    </Routes>
    <Footer />
</>
  );
}

export default App;
