import { defineStore } from 'pinia';
import api from '../services/api';

export const useUserStore = defineStore('user', {
  state: () => ({
    user: null,
    //Token'ı state değişkeni yapıyoruz ki Vue reaktif olarak izleyebilsin
    token: localStorage.getItem('userToken') || null,
    loading: false,
  }),

  getters: {
    //Kullanıcının Tam Adı (Navbar'da gösterilecek)
    fullName: (state) => {
      if (!state.user) return '';
      return `${state.user.firstName} ${state.user.lastName}`.trim();
    },
    isAuthenticated: (state) => !!state.token,
  },

  actions: {
    //Giriş Yapma Aksiyonu
    async login(credentials) {
      this.loading = true;
      try {
        const response = await api.post('/auth/login', credentials);
        
        //Backend'den gelen token yapınıza göre düzenleyin 
        const tokenValue = response.data.token || response.data;
        localStorage.setItem('userToken', tokenValue);
        this.token = tokenValue;

        //Giriş yaptıktan hemen sonra kullanıcı profilini çekip state'e kaydet
        await this.fetchUserProfile();
        return response;
      } catch (error) {
        console.error('Giriş hatası:', error);
        throw error;
      } finally {
        this.loading = false;
      }
    },

    //Profil bilgilerini API'den çekme
    async fetchUserProfile() {
      this.loading = true;
      try {
        const response = await api.get('/user/me');
        this.user = response.data;
        return response.data;
      } catch (error) {
        console.error('User profile fetch error:', error);
        throw error;
      } finally {
        this.loading = false;
      }
    },

    //Profil güncellendiğinde store'daki veriyi güncelleme
    setUserProfile(updatedUserData) {
      this.user = { ...this.user, ...updatedUserData };
    },

    logout() {
      this.user = null;
      this.token = null;  //Token null olduğu an navbar reaktif olarak Giriş Yap/Kayıt Ol'a döner
      localStorage.removeItem('userToken');
    }
  }
});