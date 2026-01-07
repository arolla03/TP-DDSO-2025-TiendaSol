import jwt from "jsonwebtoken";

export function autenticarToken(req, res, next) {
    const authHeader = req.headers["authorization"];
    const token = authHeader && authHeader.split(" ")[1];

    console.log("→ Header Authorization:", authHeader);
    console.log("→ Token recibido:", token);

    if (!token) {
        return res.status(403).json({ error: "Token no proporcionado" });
    }

    try {
        req.user = jwt.verify(token, process.env.JWT_SECRET || "kiwis");
        next();
    } catch (error) {
        return res.status(403).json({ error: "Token inválido o expirado" });
    }

}


export const verificarRol = (rolesPermitidos) => {

    return (req, res, next) => {

        if (!req.user) {
            return res.status(401).json({ message: 'No autenticado' });
        }

        const { tipo: rolDelUsuario } = req.user;
        console.log("Rol del usuario:", rolDelUsuario);
        console.log("Roles permitidos:", rolesPermitidos);

        if (!rolesPermitidos.includes(rolDelUsuario)) {
            console.log("Acceso denegado. No tienes el rol requerido.");
            return res.status(403).json({ message: 'Acceso denegado. No tienes el rol requerido.' });
        }

        next();
    };
};