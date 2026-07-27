<template>
  <div class="container mt-5">
    <div class="row justify-content-center">
      <!--1. Kart: Profil Bilgilerim -->
      <div class="col-md-6">
        <div class="card shadow-sm border-0 rounded-3 h-100">
          <div class="card-header bg-primary text-white">
            <h4 class="mb-0 fs-5">👤 Profil Bilgilerim</h4>
          </div>
          <div class="card-body">
            <!--Yükleniyor Durumu-->
            <div v-if="loading" class="text-center my-3">
              <div div class="spinner-border text-primary" role="status">
                <span class="visually-hidden">Yükleniyor...</span>
              </div>
            </div>

            <!--Profil Formu-->
            <form v-else @submit.prevent="updateProfile">
              <div class="mb-3">
                <label class="form-label fw-bold">Ad</label>
                <input
                  type="text"
                  v-model="user.firstName"
                  class="form-control"
                  required
                />
              </div>

              <div class="mb-3">
                <label class="form-label fw-bold">Soyad</label>
                <input
                  type="text"
                  v-model="user.lastName"
                  class="form-control"
                  required
                />
              </div>

              <div class="mb-3">
                <label class="form-label fw-bold">E-posta</label>
                <input
                  type="email"
                  v-model="user.email"
                  class="form-control"
                  required
                />
              </div>

              <button
                type="submit"
                class="btn btn-primary w-100 mt-2"
                :disabled="saving"
              >
                <span
                  v-if="saving"
                  class="spinner-border spinner-border-sm me-2"
                ></span>
                💾 Bilgileri Güncelle
              </button>
            </form>
          </div>
        </div>
      </div>

      <!--2. Kart: Şifre Değiştir -->
      <div class="col-md-6 mb-4">
        <div class="card shadow-sm border-0 rounded-3 h-100">
          <div class="card-header bg-warning text-dark">
            <h4 class="mb-0 fs-5">🔑 Şifre Değiştir</h4>
          </div>
          <div class="card-body">
            <form @submit.prevent="changePassword">
              <div class="mb-3">
                <label class="form-label fw-bold">Mevcut Şifre</label>
                <input
                  type="password"
                  v-model="passwordForm.currentPassword"
                  class="form-control"
                  placeholder="********"
                  required
                />
              </div>

              <div class="mb-3">
                <label class="form-label fw-bold">Yeni Şifre</label>
                <input
                  type="password"
                  v-model="passwordForm.newPassword"
                  class="form-control"
                  placeholder="********"
                  required
                />
              </div>

              <button
                type="submit"
                class="btn btn-warning w-100 mt-3 fw-bold"
                :disabled="changingPassword"
              >
                <span
                  v-if="changingPassword"
                  class="spinner-border spinner-border-sm me-2"
                ></span>
                🔒 Şifreyi Güncelle
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import axios from "axios";

export default {
  name: "ProfileView",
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
    async fetchUserProfile() {
      try {
        const token = localStorage.getItem("userToken");

        if (!token) {
          alert("Lütfen önce giriş yapınız!");
          this.$router.push("/login");
          return;
        }

        const response = await axios.get("https://localhost:7118/api/user/me", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        this.user = response.data;
      } catch (error) {
        console.error("Profil bilgileri alınamadı:", error);
        alert("Profil bilgileri yüklenirken bir hata oluştu.");
      } finally {
        this.loading = false;
      }
    },

    //Profil bilgilerini güncelleme fonksiyonu
    async updateProfile() {
      this.saving = true;
      try {
        const token = localStorage.getItem("userToken");

        const response = await axios.put(
          "https://localhost:7118/api/user/update-profile",
          this.user,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          },
        );

        alert(response.data.message || "Profiliniz başarıyla güncellendi. ✅");
      } catch (error) {
        console.error("Profil güncellenemedi:", error);
        alert("Profil güncellenirken bir hata oluştu! Lütfen tekrar deneyin.");
      } finally {
        this.saving = false;
      }
    },

    //Şifre değiştirme fonksiyonu
    async changePassword() {
      this.changingPassword = true;
      try {
        const token = localStorage.getItem("userToken");

        const response = await axios.put(
          "https://localhost:7118/api/user/change-password",
          this.passwordForm,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          },
        );

        alert(response.data.message || "Şifreniz başarıyla değiştirildi. ✅");

        //Şifre değiştirildikten sonra formu temizle
        this.passwordForm.currentPassword = "";
        this.passwordForm.newPassword = "";
      } catch (error) {
        console.error("Şifre değiştirilemedi:", error);
        alert(
          error.response?.data ||
            "Şifre değiştirme işlemi başarısız oldu. Mevcut şifrenizi kontrol edin. ❌",
        );
      } finally {
        this.changingPassword = false;
      }
    },
  },
};
</script>
  