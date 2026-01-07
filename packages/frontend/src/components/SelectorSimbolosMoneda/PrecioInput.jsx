import React, { useState } from "react";
import { Form } from "react-bootstrap";
import obtenerSimbolo from "./SelectorSimbolosMoneda.jsx";

const PrecioInput = ({ moneda, setMoneda, precio, setPrecio }) => {
    return (
        <div className="flex flex-col">
            <label className="font-semibold text-yellow-900 mb-2">Precio *</label>
            <div className="flex gap-3 items-center">
                <select
                    value={moneda}
                    onChange={(e) => setMoneda(e.target.value)}
                    className="w-1/3 rounded-lg border border-yellow-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-yellow-500 transition-all bg-white"
                    data-cy="precio-moneda-select"
                    >
                    <option value="ars">ARS</option>
                    <option value="usd">USD</option>
                    <option value="real">REAL</option>
                </select>

                <div className="relative w-2/3">
                    <span className="absolute left-3 top-2.5 text-gray-600">
                        {obtenerSimbolo(moneda)}
                    </span>
                    <input
                        type="number"
                        placeholder="Ingrese el precio"
                        min="0"
                        step="0.01"
                        value={precio}
                        onChange={(e) => setPrecio(e.target.value)}
                        className="w-full rounded-lg border border-yellow-300 pl-11 pr-3 py-2 focus:outline-none focus:ring-2 focus:ring-yellow-500 transition-all"
                        data-cy="precio-numero"
                    />
                </div>
            </div>
        </div>
    );
};

export default PrecioInput;
