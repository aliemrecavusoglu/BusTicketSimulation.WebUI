<template>
  <nav class="navbar navbar-expand-lg navbar-dark bg-dark shadow-sm">
    <div class="container">
      <!-- Logo ve Ana Sayfa Bağlantısı -->
      <router-link class="navbar-brand fw-bold text-primary" to="/">
        <i class="bi bi-bus-front-fill me-2"></i>BiletOtomasyon
      </router-link>

      <!-- Mobil Menü Butonu -->
      <button class="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#navbarNav">
        <span class="navbar-toggler-icon"></span>
      </button>

      <!-- Menü Linkleri -->
      <div class="collapse navbar-collapse" id="navbarNav">
        <ul class="navbar-nav ms-auto align-items-center">
          <li class="nav-item">
            <router-link class="nav-link fw-semibold" to="/">Seferler</router-link>
          </li>

          <!-- Giriş Yapılmamışsa Gösterilecek Linkler -->
          <template v-if="!userStore.isAuthenticated">
            <li class="nav-item ms-lg-2">
              <router-link class="btn btn-outline-light btn-sm px-3" to="/login">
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
            <li class="nav-item ms-lg-2">
              <router-link class="nav-link fw-semibold" to="/my-tickets">
                <i class="bi bi-ticket-perforated me-1"></i>Biletlerim
              </router-link>
            </li>
            <li class="nav-item ms-lg-2">
              <router-link class="nav-link fw-semibold" to="/profile">
                <i class="bi bi-person-circle me-1"></i>
                <!-- Kullanıcının adı tanımlıysa adını göster, yoksa "Profilim" yaz -->
                {{ userStore.fullName || "Profilim" }}
              </router-link>
            </li>

            <!-- Sadece admin rolüne sahip kullanıcılara gösterilecek buton -->
            <li v-if="userStore.isAdmin" class="nav-item ms-lg-3">
              <router-link class="btn btn-outline-info btn-sm px-3" to="/admin">
                <i class="bi bi-shield-lock me-1"></i>Yönetim Paneli
              </router-link>
            </li>

            <li class="nav-item ms-lg-2">
              <button @click="handleLogout" class="btn btn-outline-danger btn-sm px-3">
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
import { onMounted } from "vue";
import { useRouter } from "vue-router";
import { useUserStore } from "../stores/userStore";

const router = useRouter();
const userStore = useUserStore();

onMounted(() => {
  //Uygulama yüklendiğinde token varsa ve kullanıcı verisi henüz çekilmediyse kullanıcı profilini getir
  if (userStore.isAuthenticated && !userStore.user) {
    userStore.fetchUserProfile().catch((err) => {
      console.error("Navbar profil yükleme hatası:", err);
    });
  }
});

const handleLogout = () => {
  userStore.logout(); //Pinia içindeki logout hem store'u hem localStorage'ı temizler
  router.push("/login");
};
</script>