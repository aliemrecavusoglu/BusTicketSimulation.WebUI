<template>
  <div class="profile-container">
    <h2>Profil Ayarları</h2>

    <!-- Yükleniyor Ekranı (Sayfa ilk açılırken) -->
    <div v-if="loading" class="full-page-spinner">
      <div class="spinner"></div>
      <p>Profil bilgileri yükleniyor...</p>
    </div>

    <div v-else class="profile-content">
      <!-- Profil Bilgileri Formu -->
      <div class="card">
        <h3>Kişisel Bilgiler</h3>
        <form @submit.prevent="updateProfile">
          <div class="form-group">
            <label>Ad</label>
            <input
              v-model.trim="user.firstName"
              @input="user.firstName = user.firstName.replace(/[^a-zA-ZçğıöşüÇĞİÖŞÜ\s]/g, '')"
              type="text"
              required
              placeholder="Adınız"
            />
          </div>

          <div class="form-group">
            <label>Soyad</label>
            <input
              v-model.trim="user.lastName"
              @input="user.lastName = user.lastName.replace(/[^a-zA-ZçğıöşüÇĞİÖŞÜ\s]/g, '')"
              type="text"
              required
              placeholder="Soyadınız"
            />
          </div>

          <div class="form-group">
            <label>E-posta</label>
            <input
              v-model.trim="user.email"
              type="email"
              required
              placeholder="E-posta adresiniz"
            />
          </div>

          <button type="submit" :disabled="saving" class="btn btn-primary">
            <span v-if="saving" class="btn-spinner"></span>
            <span>{{
              saving ? "Güncelleniyor..." : "Bilgileri Güncelle"
            }}</span>
          </button>
        </form>
      </div>

      <!-- Şifre Değiştirme Formu -->
      <div class="card mt-4">
        <h3>Şifre Değiştir</h3>
        <form @submit.prevent="changePassword">
          <div class="form-group">
            <label>Mevcut Şifre</label>
            <input
              v-model="passwordForm.currentPassword"
              type="password"
              required
              placeholder="Mevcut şifreniz"
            />
          </div>

          <div class="form-group">
            <label>Yeni Şifre</label>
            <input
              v-model="passwordForm.newPassword"
              type="password"
              required
              minlength="6"
              placeholder="Yeni şifreniz (En az 6 karakter)"
            />
          </div>

          <div class="form-group">
            <label>Yeni Şifre (Tekrar)</label>
            <input
              v-model="passwordForm.confirmPassword"
              type="password"
              required
              placeholder="Yeni şifrenizi doğrulayın"
            />
          </div>

          <button
            type="submit"
            :disabled="changingPassword"
            class="btn btn-secondary"
          >
            <span v-if="changingPassword" class="btn-spinner"></span>
            <span>{{
              changingPassword ? "Değiştiriliyor..." : "Şifreyi Değiştir"
            }}</span>
          </button>
        </form>
      </div>
    </div>
  </div>
</template>

<script>
import api from "../services/api";
import { useToast } from "vue-toastification";
import { useUserStore } from "../stores/userStore";

export default {
  name: "ProfileView",
  setup() {
    const toast = useToast();
    const userStore = useUserStore(); //Pinia store entegrasyonu
    return { toast, userStore };
  },
  data() {
    return {
      user: {
        firstName: "",
        lastName: "",
        email: "",
      },
      passwordForm: {
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      },
      loading: true,
      saving: false,
      changingPassword: false,
    };
  },
  mounted() {
    this.fetchUserProfile();
  },
  methods: {
    //Profil bilgilerini getir
    async fetchUserProfile() {
      try {
        //Store üzerinden profil çekiliyor
        const data = await this.userStore.fetchUserProfile();
        this.user = { ...data };
      } catch (error) {
        this.toast.error("Profil bilgileri yüklenirken bir hata oluştu.");
      } finally {
        this.loading = false;
      }
    },

    //Profil güncelle
    async updateProfile() {
      if (this.user.firstName.trim().length < 2 || this.user.lastName.trim().length < 2) {
        this.toast.warning("Ad ve soyad alanları en az 2 harf olmalıdır!");
        return;
      }

      this.saving = true;
      try {
        const response = await api.put("/user/update-profile", this.user);

        //Güncellenen veriyi pinia store'a push ediyoruz böylece navbar ve tüm uygulama anında güncelleniyor
        this.userStore.setUserProfile(this.user);

        this.toast.success(
          response.data.message || "Profiliniz başarıyla güncellendi. ✅",
        );
      } catch (error) {
        console.error("Profil güncellenemedi:", error);
        this.toast.error("Profil güncellenirken bir hata oluştu!");
      } finally {
        this.saving = false;
      }
    },

    //Şifre değiştir
    async changePassword() {
      if (this.passwordForm.newPassword !== this.passwordForm.confirmPassword) {
        this.toast.warning("Yeni şifreler birbiriyle eşleşmiyor!");
        return;
      }

      if (this.passwordForm.newPassword.length < 6) {
        this.toast.warning("Yeni şifre en az 6 karakter olmalıdır!");
        return;
      }

      this.changingPassword = true;
      try {
        const payload = {
          currentPassword: this.passwordForm.currentPassword,
          newPassword: this.passwordForm.newPassword,
        };

        const response = await api.put("/user/change-password", payload);

        this.toast.success(
          response.data.message ||
            "Şifreniz başarıyla değiştirildi. Güvenliğiniz için tekrar giriş yapmalısınız. ✅",
        );

        this.passwordForm.currentPassword = "";
        this.passwordForm.newPassword = "";
        this.passwordForm.confirmPassword = "";

        //Oturum kapatılıyor ve /login sayfasına yönlendiriliyor
        setTimeout(() => {
          this.userStore.logout(); //Hem localStorage.removeItem("userToken") yapıyor hem de Pinia'yı temizliyor
          this.$router.push("/login");
        }, 1500);
      } catch (error) {
        console.error("Şifre değiştirilemedi:", error);
        const errorMsg =
          error.response?.data?.message ||
          error.response?.data ||
          "Şifre değiştirme başarısız! Mevcut şifrenizi kontrol edin.";
        this.toast.error(errorMsg);
      } finally {
        this.changingPassword = false;
      }
    },
  },
};
</script>

<style scoped>
.profile-container {
  max-width: 600px;
  margin: 30px auto;
  padding: 0 15px;
}

.card {
  background: #ffffff;
  padding: 24px;
  border-radius: 12px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
}

.mt-4 {
  margin-top: 24px;
}

.form-group {
  margin-bottom: 18px;
  display: flex;
  flex-direction: column;
}

.form-group label {
  font-weight: 600;
  margin-bottom: 6px;
  color: #333;
}

.form-group input {
  padding: 12px;
  border: 1px solid #e0e0e0;
  border-radius: 6px;
  font-size: 14px;
  transition: border-color 0.2s;
}

.form-group input:focus {
  outline: none;
  border-color: #007bff;
}

.btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 12px 20px;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  font-weight: 600;
  transition: opacity 0.2s;
}

.btn:disabled {
  opacity: 0.7;
  cursor: not-allowed;
}

.btn-primary {
  background-color: #007bff;
  color: white;
}

.btn-secondary {
  background-color: #28a745;
  color: white;
}

/* Spinner Animasyonları */
.full-page-spinner {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 50px 0;
}

.spinner {
  width: 40px;
  height: 40px;
  border: 4px solid #f3f3f3;
  border-top: 4px solid #007bff;
  border-radius: 50%;
  animation: spin 1s linear infinite;
}

.btn-spinner {
  width: 16px;
  height: 16px;
  border: 2px solid #ffffff;
  border-top: 2px solid transparent;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}

@keyframes spin {
  0% {
    transform: rotate(0deg);
  }
  100% {
    transform: rotate(360deg);
  }
}
</style>
