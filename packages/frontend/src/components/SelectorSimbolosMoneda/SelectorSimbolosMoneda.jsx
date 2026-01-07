const obtenerSimbolo = (codigo) => {

    const codigoUpper = codigo?.toUpperCase();
    
    switch (codigoUpper) {
        case "PESO_ARG":
        case "ARS":
            return "$";
        case "DOLAR_USA":
        case "USD":
            return "US$";
        case "REAL":
        case "REAL_BR":
            return "R$";
        default:
            return "$"; 
    }
};

export default obtenerSimbolo;