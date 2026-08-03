<template>
  <div id="app">
    <!-- Üst Menü -->
    <Navbar />

    <!-- Dinamik Sayfa İçeriği -->
    <main class="container-fluid py-3">
      <router-view />
    </main>

    <!-- Global Toast Bildirimi -->
    <div class="position-fixed top-0 end-0 p-3" style="z-index: 1080">
      <div
        v-if="toast.show"
        class="toast show align-items-center text-white border-0 shadow-lg"
        :class="toast.type === 'success' ? 'bg-success' : 'bg-danger'"
        role="alert"
        aria-live="assertive"
        aria-atomic="true"
      >
        <div class="d-flex">
          <div class="toast-body fw-bold">
            <i
              class="bi me-2 align-middle text-warning"
              :class="
                toast.type === 'success'
                  ? 'bi-check-circle-fill'
                  : 'bi-exclamation-triangle-fill'
              "
            ></i>
            {{ toast.message }}
          </div>
          <button
            type="button"
            class="btn-close btn-close-white me-2 m-auto"
            @click="toast.show = false"
          ></button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, provide } from "vue";
import Navbar from "./components/Navbar.vue";

//Toast bildirim durumunu tutan reaktif nesne
const toast = ref({
  show: false,
  message: "",
  type: "success", //'success' veya 'error'
});

const showNotification = (message, type = "success") => {
  toast.value.message = message;
  toast.value.type = type;
  toast.value.show = true;

  //5 saniye sonra bildirimi otomatik olarak gizle
  setTimeout(() => {
    toast.value.show = false;
  }, 5000);
};

//Alt bileşenler için bildirimi erişilebilir yapıyoruz
//provide ile props'a gerek kalmadan hangi alt bileşen inject('showNotification') dediği an bileşen bu fonksiyona erişebilir ve bildirim gösterebilir
provide("showNotification", showNotification);
</script>

<style>
body {
  background-color: #f8f9fa;
}
</style>
