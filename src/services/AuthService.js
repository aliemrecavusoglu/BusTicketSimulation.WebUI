import api from './api';

export const authService = {
    //Kayıt işlemi
    register(userData) {
        return api.post('/auth/register', userData);
    },

    //Giriş işlemi
    async login(credentials) {
        const response = await api.post('/auth/login', credentials);
        if (response.data.token) {
            localStorage.setItem('userToken', response.data.token);
        }
        return response.data;
    },
    
    //Çıkış işlemi
    logout() {
        localStorage.removeItem('userToken');
    }
};