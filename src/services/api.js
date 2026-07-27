import axios from 'axios';

const api = axios.create({
    baseURL: 'https://localhost:7118/api', 
    headers: {
        'Content-Type': 'application/json',
    },
});

//Interceptor: Her istekte localStorage'daki token'ı header'a ekler
api.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('userToken');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => promise.reject(error)
);

export default api;