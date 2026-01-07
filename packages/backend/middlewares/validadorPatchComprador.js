import { TipoUsuario } from "../entities/domain/enums/TipoUsuario.js";
import {accesoARecursoAjeno} from "../errors/accesoARecursoAjeno.js";

export const validarPatchComprador = (req, res, next) => {
    const tipo = req.user.tipo;
    console.log("→ Entrando al middleWare");
    console.log("Cuerpo recibido en PATCH:", req.body);
    if (tipo === TipoUsuario.ADMIN || tipo === TipoUsuario.VENDEDOR) {
        return next();
    }

    // Si es comprador, verificamos que solo pueda modificar el stock y las u. vendidas
    if (tipo === TipoUsuario.COMPRADOR) {
        const bodyKeys = Object.keys(req.body);
        const camposPermitidos = ['id', 'cantidadVendida'];

        const intentoDeModificarCampoNoPermitido = bodyKeys.some(
            key => !camposPermitidos.includes(key)
        );

        if (intentoDeModificarCampoNoPermitido) {
           
            throw new accesoARecursoAjeno('Un comprador solo puede modificar stock y unidades vendidas.');
        }
        console.log("→ Saliendo del middleware patchcomprador");
        return next();
    }
}