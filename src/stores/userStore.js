import { defineStore } from 'pinia';
import api from '../services/api';

// JWT Token içinden rol bilgisini güvenli şekilde çözen yardımcı fonksiyon
function parseRoleFromToken(token) {
  if (!token) return null;
  try {
    const base64Url = token.split('.')[1];
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    const jsonPayload = decodeURIComponent(
      atob(base64)
        .split('')
        .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
        .join('')
    );
    const payload = JSON.parse(jsonPayload);

    //Token içindeki olası tüm rol alanlarını kontrol et
    const roleClaim =
      payload.role ||
      payload.Role ||
      payload.roles ||
      payload['http://schemas.microsoft.com/ws/2008/06/identity/claims/role'] ||
      null;

    //Eğer rol dizi olarak geldiyse ilk elemanı al, tekil ise doğrudan döndür
    return Array.isArray(roleClaim) ? roleClaim[0] : roleClaim;
  } catch {
    return null;
  }
}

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
    //Kullanıcının admin yetkisine sahip olup olmadığını kontrol eder
    isAdmin: (state) => {
      const userRole = state.user?.role || state.user?.Role || parseRoleFromToken(state.token);
      if (!userRole) return false;
      return String(userRole).toLowerCase() === 'admin';
    },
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