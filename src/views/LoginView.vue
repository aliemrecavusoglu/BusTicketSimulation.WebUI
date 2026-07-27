<template>
  <div class="container mt-5" style="max-width: 450px">
    <div class="card shadow-sm border-0 p-4">
      <h3 class="text-center mb-4 fw-bold text-dark">Giriş Yap 🔑</h3>

      <div v-if="errorMessage" class="alert alert-danger py-2 mb-3">
        {{ errorMessage }}
      </div>

      <form @submit.prevent="handleLogin">
        <div class="mb-3">
          <label class="form-label fw-semibold">E-Posta Adresi</label>
          <input
            v-model="form.email"
            type="email"
            class="form-control"
            placeholder="örnek: emre@deneme.com"
            required
          />
        </div>

        <div class="mb-3">
          <label class="form-label fw-semibold">Şifre</label>
          <input
            v-model="form.password"
            type="password"
            class="form-control"
            placeholder="********"
            required
          />
        </div>

        <button type="submit" class="btn btn-primary w-100 fw-bold mt-2">
          Giriş Yap
        </button>
      </form>

      <div class="text-center mt-3">
        <small class="text-muted">
          Hesabınız yok mu?
          <router-link to="/register" class="text-decoration-none fw-bold"
            >Kayıt Ol</router-link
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

const form = ref({
  email: "",
  password: "",
});

const handleLogin = async () => {
  try {
    errorMessage.value = "";
    await authService.login(form.value);

    if (showNotification) {
      showNotification("Giriş başarılı! Hoş geldiniz 🎉", "success");
    }

    // Giriş başarılı olunca ana sayfaya (seferler sayfasına) yönlendiriyoruz
    router.push("/");
  } catch (error) {
    errorMessage.value =
      error.response?.data ||
      "Giriş başarısız. Lütfen bilgilerinizi kontrol edin!";
  }
};
</script>
