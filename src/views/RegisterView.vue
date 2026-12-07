<template>
  <div class="container mt-5" style="max-width: 480px">
    <div class="card shadow-sm border-0 p-4">
      <h3 class="text-center mb-4 fw-bold text-dark">Kayıt Ol 📝</h3>

      <div v-if="errorMessage" class="alert alert-danger py-2 mb-3">
        {{ errorMessage }}
      </div>

      <form @submit.prevent="handleRegister">
        <!-- Ad ve Soyad Ayrı Inputlar -->
        <div class="row">
          <div class="col-md-6 mb-3">
            <label class="form-label fw-semibold">Ad</label>
            <input
              v-model="form.firstName"
              @input="form.firstName = form.firstName.replace(/[^a-zA-ZçğıöşüÇĞİÖŞÜ\s]/g, '')"
              type="text"
              class="form-control"
              placeholder="Emre"
              required
            />
          </div>

          <div class="col-md-6 mb-3">
            <label class="form-label fw-semibold">Soyad</label>
            <input
              v-model="form.lastName"
              @input="form.lastName = form.lastName.replace(/[^a-zA-ZçğıöşüÇĞİÖŞÜ\s]/g, '')"
              type="text"
              class="form-control"
              placeholder="Yılmaz"
              required
            />
          </div>
        </div>

        <div class="mb-3">
          <label class="form-label fw-semibold">E-Posta Adresi</label>
          <input
            v-model="form.email"
            type="email"
            class="form-control"
            placeholder="emre@deneme.com"
            required
          />
        </div>

        <div class="mb-3">
          <label class="form-label fw-semibold">Şifre</label>
          <input
            v-model="form.password"
            type="password"
            class="form-control"
            placeholder="******"
            required
          />
        </div>

        <button type="submit" class="btn btn-success w-100 fw-bold mt-2">
          Kayıt Ol
        </button>
      </form>

      <div class="text-center mt-3">
        <small class="text-muted">
          Zaten hesabınız var mı?
          <router-link to="/login" class="text-decoration-none fw-bold"
            >Giriş Yap</router-link
          >
        </small>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, inject } from "vue";
import { useRouter } from "vue-router";
import { authService } from "../services/AuthService";

const router = useRouter();
const showNotification = inject("showNotification");
const errorMessage = ref("");

// DTO'muza uygun olarak firstName ve lastName alanları tanımlandı
const form = ref({
  firstName: "",
  lastName: "",
  email: "",
  password: "",
});

const handleRegister = async () => {
  try {
    errorMessage.value = "";
    await authService.register(form.value);

    if (showNotification) {
      showNotification(
        "Kayıt başarıyla oluşturuldu! Şimdi giriş yapabilirsiniz. ✅",
        "success",
      );
    }

    // Kayıt sonrası doğrudan login sayfasına yönlendiriyoruz
    router.push("/login");
  } catch (error) {
    errorMessage.value =
      error.response?.data || "Kayıt işlemi sırasında bir hata oluştu!";
  }
};
</script>
