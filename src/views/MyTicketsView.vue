<template>
  <div class="container mt-5">
    <h2 class="mb-4 text-primary">🎫 Satın Aldığım Biletler</h2>

    <!-- Yükleniyor Durumu -->
    <div v-if="loading" class="text-center my-5">
      <div class="spinner-border text-primary" role="status">
        <span class="visually-hidden">Yükleniyor...</span>
      </div>
      <p class="mt-2">Biletleriniz getiriliyor...</p>
    </div>

    <!-- Bilet Yoksa Gösterilecek Mesaj -->
    <div v-else-if="tickets.length === 0" class="alert alert-info text-center">
      Henüz satın aldığınız bir bilet bulunmamaktadır. 🚌
    </div>

    <!-- Bilet Listesi -->
    <div v-else class="row">
      <div
        class="col-md-6 mb-4"
        v-for="ticket in tickets"
        :key="ticket.ticketId"
      >
        <div class="card shadow-sm border-0 rounded-3">
          <div
            class="card-header bg-dark text-white d-flex justify-content-between align-items-center"
          >
            <span class="fw-bold">🚌 {{ ticket.busPlateNumber }}</span>
            <span class="badge bg-warning text-dark"
              >Koltuk No: {{ ticket.seatNumber }}</span
            >
          </div>
          <div class="card-body">
            <div class="d-flex justify-content-between align-items-center mb-3">
              <h5 class="card-title text-success mb-0">
                {{ ticket.from }} ➔ {{ ticket.to }}
              </h5>
              <span class="fw-bold fs-5 text-primary"
                >{{ ticket.price }} TL</span
              >
            </div>

            <hr />

            <div class="d-flex justify-content-between text-muted small">
              <span
                >📅 <b>Tarih:</b> {{ formatDate(ticket.departureTime) }}</span
              >
              <span
                >⏰ <b>Saat:</b> {{ formatTime(ticket.departureTime) }}</span
              >
              <span>👤 <b>Cinsiyet:</b> {{ ticket.gender }}</span>
            </div>

            <!--Bilet İptal Butonu-->
            <button
              @click="cancelTicket(ticket.ticketId)"
              class="btn btn-outline-danger btn-sm w-100 mt-2"
            >
              <i class="bi bi-trash me-1"></i> Bileti İptal Et
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import axios from "axios";

export default {
  name: "MyTicketsView",
  data() {
    return {
      tickets: [],
      loading: true,
    };
  },
  mounted() {
    this.fetchMyTickets();
  },
  methods: {
    async fetchMyTickets() {
      try {
        //LocalStorage'dan JWT Token'ı alıyoruz
        const token = localStorage.getItem("userToken");

        if (!token) {
          alert("Lütfen önce giriş yapınız!");
          this.$router.push("/login");
          return;
        }

        const response = await axios.get(
          "https://localhost:7118/api/ticket/my-tickets",
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          },
        );

        this.tickets = response.data;
      } catch (error) {
        console.error("Biletler yüklenirken hata oluştu:", error);
        if (error.response && error.response.status === 401) {
          alert("Oturum süreniz dolmuş, lütfen tekrar giriş yapın.");
          this.$router.push("/login");
        }
      } finally {
        this.loading = false;
      }
    },
    //Tarih ve saati formatlamak için yardımcı fonksiyonlar
    formatDate(dateString) {
      if (!dateString) return "";
      const date = new Date(dateString);
      return date.toLocaleDateString("tr-TR", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
      });
    },
    formatTime(dateString) {
      if (!dateString) return "";
      const date = new Date(dateString);
      return date.toLocaleTimeString("tr-TR", {
        hour: "2-digit",
        minute: "2-digit",
      });
    },
    //Bilet iptal fonksiyonu
    async cancelTicket(ticketId) {
      if (
        !confirm(
          "Bu bileti iptal etmek istediğinize emin misiniz? Bu işlem geri alınamaz.",
        )
      ) {
        return;
      }

      try {
        const token = localStorage.getItem("userToken");
        const response = await axios.delete(
          `https://localhost:7118/api/ticket/${ticketId}`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          },
        );

        alert(response.data.message || "Bilet başarıyla iptal edildi.");

        //İptal edilen bileti listeden kaldır
        this.tickets = this.tickets.filter((t) => t.ticketId !== ticketId);
      } catch (error) {
        console.error("Bilet iptal hatası:", error);
        const errorMessage =
          error.response?.data?.message ||
          error.response?.data ||
          "Bilet iptal edilirken bir hata oluştu.";
        alert(errorMessage);
      }
    },
  },
};
</script>
