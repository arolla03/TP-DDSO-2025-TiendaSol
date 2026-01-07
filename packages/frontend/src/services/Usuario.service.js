import apiClient from './apiClient';

export async function registrarUsuario(nombre, email, password, telefono, tipo) {
    try {
        const params = {
            nombre: nombre,
            email: email,
            password: password,
            telefono: telefono,
            tipo: tipo
        }

        const response = await apiClient.post('/usuarios', params);
        return response.data;
        
    } catch(error) {
        throw error; 
    }
}

export async function loginUsuario(email, password) {
    try {
        const response = await apiClient.post('/usuarios/login', {email, password});
        
        const token = response.data.token;
        
        if (token) {
            localStorage.setItem('token', token);
            console.log('Token recibido y guardado:', token);
            return token;
        } else {
            throw new Error('No se recibió token del servidor');
        }

    } catch (error) {
        console.error('Error:', error);
        console.error('Error.response:', error.response);
        
        throw error;
    }
}

export async function logoutUsuario() {
    try {
        localStorage.removeItem('token');
        console.log('Sesión cerrada correctamente.');
        window.location.href = '/login';
        
    } catch (error) {
        console.error('Error al cerrar sesión:', error);
        localStorage.removeItem('token');
        throw error; 
    }
}