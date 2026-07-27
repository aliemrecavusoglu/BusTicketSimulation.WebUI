<template>
  <nav class="navbar navbar-expand-lg navbar-dark bg-dark shadow-sm">
    <div class="container">
      <!-- Logo ve Ana Sayfa Bağlantısı -->
      <router-link class="navbar-brand fw-bold text-primary" to="/">
        <i class="bi bi-bus-front-fill me-2"></i>BiletOtomasyon
      </router-link>

      <!-- Mobil Menü Butonu -->
      <button
        class="navbar-toggler"
        type="button"
        data-bs-toggle="collapse"
        data-bs-target="#navbarNav"
      >
        <span class="navbar-toggler-icon"></span>
      </button>

      <!-- Menü Linkleri -->
      <div class="collapse navbar-collapse" id="navbarNav">
        <ul class="navbar-nav ms-auto align-items-center">
          <li class="nav-item">
            <router-link class="nav-link fw-semibold" to="/"
              >Seferler</router-link
            >
          </li>

          <!-- Giriş Yapılmamışsa Gösterilecek Linkler -->
          <template v-if="!isLoggedIn">
            <li class="nav-item ms-lg-2">
              <router-link
                class="btn btn-outline-light btn-sm px-3"
                to="/login"
              >
                Giriş Yap
              </router-link>
            </li>
            <li class="nav-item ms-2">
              <router-link class="btn btn-primary btn-sm px-3" to="/register">
                Kayıt Ol
              </router-link>
            </li>
          </template>

          <!-- Giriş Yapılmışsa Gösterilecek Linkler -->
          <template v-else>
            <li class="nav-item">
              <router-link class="nav-link fw-semibold" to="/profile">
                <i class="bi bi-person-circle me-1"></i>Profilim
              </router-link>
            </li>
            <li class="nav-item ms-lg-2">
              <router-link class="nav-link fw-semibold" to="/my-tickets">
                <i class="bi bi-ticket-perforated me-1"></i>Biletlerim
              </router-link>
            </li>
            <li class="nav-item ms-lg-3">
              <button
                @click="handleLogout"
                class="btn btn-outline-danger btn-sm px-3"
              >
                <i class="bi bi-box-arrow-right me-1"></i>Çıkış Yap
              </button>
            </li>
          </template>
        </ul>
      </div>
    </div>
  </nav>
</template>

<script setup>
import { ref, watch } from "vue";
import { useRouter, useRoute } from "vue-router";
import { authService } from "../services/AuthService";

const router = useRouter();
const route = useRoute();
const isLoggedIn = ref(false);

// Token durumunu kontrol eden yardımcı fonksiyon
const checkLoginStatus = () => {
  isLoggedIn.value = !!localStorage.getItem("userToken");
};

//Sayfa her değiştiğinde (örneğin /login'den / sayfasına geçildiğinde) token durumunu tekrar kontrol et
watch(
  () => route.path,
  () => {
    checkLoginStatus();
  },
  { immediate: true },
);

const handleLogout = () => {
  authService.logout();
  isLoggedIn.value = false;
  router.push("/login");
};
</script>
