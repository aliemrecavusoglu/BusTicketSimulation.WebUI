import axios from 'axios';
import { useUserStore } from "../stores/userStore";

//Tüm http istteklerinin kalbi
const api = axios.create({
    baseURL: 'https://localhost:7118/api', 
    headers: {
        'Content-Type': 'application/json',
    },
});

//Request Interceptor: Her istekte localStorage'daki token'ı header'a ekler
api.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('userToken');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => Promise.reject(error)
);

//Response Interceptor: 401 hatası alındığında kullanıcıyı login sayfasına yönlendirir ve localStorage'daki token'ı siler
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      const userStore = useUserStore();
      userStore.logout();   //Token ve state sıfırlanır navbar anında güncellenir
      window.location.href = "/login";
    }
    return Promise.reject(error);
  }
);

export default api;