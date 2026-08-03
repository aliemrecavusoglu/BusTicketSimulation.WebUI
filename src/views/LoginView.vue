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

        <button
          type="submit"
          :disabled="loading"
          class="btn btn-primary w-100 fw-bold mt-2 d-flex align-items-center justify-content-center gap-2"
        >
          <span
            v-if="loading"
            class="spinner-border spinner-border-sm"
            role="status"
            aria-hidden="true"
          ></span>
          <span>{{ loading ? "Giriş Yapılıyor..." : "Giriş Yap" }}</span>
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
import { useUserStore } from "../stores/userStore";
import { useToast } from "vue-toastification";

const router = useRouter();
const userStore = useUserStore();
const toast = useToast();
const showNotification = inject("showNotification", null);

const errorMessage = ref("");
const loading = ref(false);

const form = ref({
  email: "",
  password: "",
});

const handleLogin = async () => {
  loading.value = true;
  try {
    errorMessage.value = "";

    //Pinia Store üzerindeki login aksiyonunu çağırıyoruz
    //Bu aksiyon token'ı kaydedip arka planda profil verilerini otomatik çeker
    await userStore.login(form.value);

    if (showNotification) {
      showNotification("Giriş başarılı! Hoş geldiniz 🎉", "success");
    } else if (toast) {
      toast.success("Giriş başarılı! Hoş geldiniz 🎉");
    }

    //Giriş başarılı olunca ana sayfaya (seferler sayfasına) yönlendiriyoruz
    router.push("/");
  } catch (error) {
    const errorMsg =
      error.response?.data?.message ||
      error.response?.data ||
      "Giriş başarısız. Lütfen bilgilerinizi kontrol edin!";

    errorMessage.value = errorMsg;

    if (toast) {
      toast.error(errorMsg);
    }
  } finally {
    loading.value = false;
  }
};
</script>
