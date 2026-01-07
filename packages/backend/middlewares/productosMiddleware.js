import { ErrorProductoNoEncontrado } from "../errors/productoNoEncontrado.js"
import { ErrorProductoNoDisponible } from "../errors/productoSinStock.js";
import { ErrorFiltradoPrecioIncorrecto } from "../errors/filtroPrecioIncorrecto.js";
import { CampoFaltanteError } from "../errors/campoFaltanteError.js";
import { accesoARecursoAjeno } from "../errors/accesoARecursoAjeno.js";
import { campoNoValidoError } from "../errors/campoNoValidoError.js";
export function ProductoErrorHandler(err, _req, res, _next){
    console.log(err.message);

    if(err.constructor.name == ErrorProductoNoEncontrado.name) {
        res.status(404).json({ id: err.id, message: err.message });
        return;
    }
    // 409: conflict -> Indica que no se pudo procesar la solicitud porque el 
    // estado actual del recurso (el stock disponible) no es compatible con la 
    // solicitud (la cantidad pedida).
    if (err.constructor.name == ErrorProductoNoDisponible.name) {
        res.status(409).json({ id: err.id, message: err.message });
        return;
    }

    if (err.constructor.name == ErrorFiltradoPrecioIncorrecto.name) {
        res.status(400).json({ id: err.id, message: err.message });
        return;
    }

    if (err.constructor.name == CampoFaltanteError.name) {
        res.status(400).json({message: err.message });
        return;
    }

    if (err.constructor.name == campoNoValidoError.name) {
        res.status(400).json({ message: err.message });
        return;
    }
    if (err.constructor.name == accesoARecursoAjeno.name) {
        res.status(400).json({ message: err.message });
        return;
    }
    res.status(500).json({ error: "¡Disculpa las molestias! Algo sucedió en el servidor." });

}