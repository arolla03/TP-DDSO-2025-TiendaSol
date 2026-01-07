import axios from 'axios';

const apiClient = axios.create({
    baseURL: 'https://ddsogrupo8-1-0.onrender.com',
    timeout: 5000,
    headers: {
        'Content-Type': 'application/json'
    }
});

apiClient.interceptors.request.use((config) => {
    const token = localStorage.getItem('token');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

apiClient.interceptors.response.use(
    response => response,
    error => {
        if (error.response && error.response.status === 401) {
            const currentPath = window.location.pathname;
            if (currentPath !== '/login' && currentPath !== '/registro') {
                localStorage.removeItem('token');
                window.location.href = '/login';
            } else {
                localStorage.removeItem('token');
            }
        }
        return Promise.reject(error);
    }
);
//.

export default apiClient;