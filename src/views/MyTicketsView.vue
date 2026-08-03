<template>
  <div class="container mt-5">
    <h2 class="mb-4 text-primary fw-bold">🎫 Satın Aldığım Biletler</h2>

    <!-- Yükleniyor Durumu -->
    <div v-if="loading" class="text-center my-5">
      <div class="spinner-border text-primary" role="status">
        <span class="visually-hidden">Yükleniyor...</span>
      </div>
      <p class="mt-2 text-muted">Biletleriniz getiriliyor...</p>
    </div>

    <!-- Bilet Yoksa Gösterilecek Mesaj -->
    <div
      v-else-if="tickets.length === 0"
      class="alert alert-info text-center shadow-sm p-4 rounded-3"
    >
      <i class="bi bi-ticket-detailed fs-1 d-block mb-2 text-info"></i>
      Henüz satın aldığınız bir bilet bulunmamaktadır. 🚌
    </div>

    <!-- Bilet Listesi -->
    <div v-else class="row">
      <div
        class="col-md-6 mb-4"
        v-for="ticket in sortedTickets"
        :key="ticket.ticketId"
      >
        <div class="card shadow-sm border-0 rounded-3 h-100">
          <div
            class="card-header bg-dark text-white d-flex justify-content-between align-items-center"
          >
            <span class="fw-bold">🚌 {{ ticket.busPlateNumber }}</span>
            <div>
              <!-- Geçmiş / Aktif Bilet Rozeti -->
              <span
                :class="[
                  'badge me-2',
                  isPastTrip(ticket.departureTime)
                    ? 'bg-secondary'
                    : 'bg-success',
                ]"
              >
                {{ isPastTrip(ticket.departureTime) ? "Tamamlandı" : "Aktif" }}
              </span>
              <span class="badge bg-warning text-dark"
                >Koltuk No: {{ ticket.seatNumber }}</span
              >
            </div>
          </div>
          <div class="card-body d-flex flex-column justify-content-between">
            <div>
              <div
                class="d-flex justify-content-between align-items-center mb-3"
              >
                <h5 class="card-title text-success mb-0 fw-bold">
                  {{ ticket.from }} ➔ {{ ticket.to }}
                </h5>
                <span class="fw-bold fs-5 text-primary"
                  >{{ ticket.price }} TL</span
                >
              </div>

              <!--Yolcu ve PNR bilgileri-->
              <div
                class="bg-light p-3 rounded-3 mb-3 border d-flex justify-content-between align-items-center"
              >
                <div>
                  <small class="text-muted d-block mb-1 fw-bold">
                    <i class="bi bi-person-badge-fill me-1"></i>Yolcu
                  </small>
                  <span class="text-dark fw-bold text-uppercase">
                    {{ ticket.firstName }} {{ ticket.lastName }}
                  </span>
                </div>
                <div class="text-end">
                  <small class="text-muted d-block mb-1 fw-bold">
                    <i class="bi bi-upc-scan me-1"></i>PNR Kodu
                  </small>
                  <span
                    class="text-primary fw-bold"
                    style="letter-spacing: 1px"
                  >
                    <!-- Veritabanından gelen PNR kodu (eğer yoksa TR-XXXXX gösterir) -->
                    {{ ticket.pnrNumber || "TR-XXXXX" }}
                  </span>
                </div>
              </div>

              <hr class="mt-0" />

              <div class="d-flex justify-content-between text-muted small mb-3">
                <span
                  >📅 <b>Tarih:</b> {{ formatDate(ticket.departureTime) }}</span
                >
                <span
                  >⏰ <b>Saat:</b> {{ formatTime(ticket.departureTime) }}</span
                >
                <span>👤 <b>Cinsiyet:</b> {{ ticket.gender }}</span>
              </div>
            </div>

            <!-- Bilet İptal Butonu -->
            <!-- Eğer sefer tarihi geçmişse buton pasif duruma geçer -->
            <button
              v-if="!isPastTrip(ticket.departureTime)"
              @click="openCancelModal(ticket.ticketId)"
              class="btn btn-outline-danger btn-sm w-100 mt-2 fw-semibold"
            >
              <i class="bi bi-trash me-1"></i> Bileti İptal Et
            </button>
            <button
              v-else
              disabled
              class="btn btn-light btn-sm w-100 mt-2 text-muted fw-semibold border"
            >
              <i class="bi bi-clock-history me-1"></i> Bu Sefer Tamamlandı
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Özel İptal Onay Modalı -->
    <div
      v-if="selectedTicketId"
      class="modal fade show d-block"
      tabindex="-1"
      style="background-color: rgba(0, 0, 0, 0.5)"
    >
      <div class="modal-dialog modal-dialog-centered">
        <div class="modal-content border-0 shadow-lg rounded-4">
          <div class="modal-header bg-danger text-white">
            <h5 class="modal-title fw-bold">
              <i class="bi bi-exclamation-triangle-fill me-2"></i>Bilet İptal
              Onayı
            </h5>
            <button
              type="button"
              class="btn-close btn-close-white"
              @click="selectedTicketId = null"
              :disabled="cancelling"
            ></button>
          </div>
          <div class="modal-body text-center py-4">
            <p class="fs-6 text-secondary mb-0">
              Bu bileti iptal etmek istediğinize emin misiniz?<br />
              <strong class="text-danger">Bu işlem geri alınamaz!</strong>
            </p>
          </div>
          <div class="modal-footer bg-light">
            <button
              type="button"
              class="btn btn-secondary fw-bold"
              @click="selectedTicketId = null"
              :disabled="cancelling"
            >
              Vazgeç
            </button>
            <button
              type="button"
              class="btn btn-danger fw-bold d-flex align-items-center gap-2"
              @click="confirmCancelTicket"
              :disabled="cancelling"
            >
              <span
                v-if="cancelling"
                class="spinner-border spinner-border-sm"
                role="status"
              ></span>
              <span>{{
                cancelling ? "İptal Ediliyor..." : "Evet, İptal Et"
              }}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from "vue";
import { useRouter } from "vue-router";
import { ticketService } from "../services/TicketService";
import { useToast } from "vue-toastification";

const router = useRouter();
const toast = useToast();

const tickets = ref([]);
const loading = ref(true);
const cancelling = ref(false);
const selectedTicketId = ref(null);

//Biletleri kalkış tarihine göre en yeniden en eskiye doğru sıralama
const sortedTickets = computed(() => {
  return [...tickets.value].sort((a, b) => {
    return new Date(b.departureTime) - new Date(a.departureTime);
  });
});

//Sefer tarihinin geçip geçmediğini kontrol eden fonksiyon
const isPastTrip = (departureTime) => {
  if (!departureTime) return false;
  return new Date(departureTime) < new Date();
};

//Kullanıcının biletlerini çeken fonksiyon
const fetchMyTickets = async () => {
  try {
    const response = await ticketService.getMyTickets();
    tickets.value = response.data;
  } catch (error) {
    console.error("Biletler yüklenirken hata oluştu:", error);
    toast.error("Biletleriniz yüklenirken bir sorun oluştu.");
  } finally {
    loading.value = false;
  }
};

//Tarihi formatlamak için yardımcı fonksiyon
const formatDate = (dateString) => {
  if (!dateString) return "";
  const date = new Date(dateString);
  return date.toLocaleDateString("tr-TR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
};

//Saati formatlamak için yardımcı fonksiyon
const formatTime = (dateString) => {
  if (!dateString) return "";
  const date = new Date(dateString);
  return date.toLocaleTimeString("tr-TR", {
    hour: "2-digit",
    minute: "2-digit",
  });
};

//Onay modalını açan fonksiyon
const openCancelModal = (ticketId) => {
  selectedTicketId.value = ticketId;
};

//Modaldan 'Evet' denince bilet iptalini gerçekleştiren fonksiyon
const confirmCancelTicket = async () => {
  if (!selectedTicketId.value) return;

  const ticketId = selectedTicketId.value;
  cancelling.value = true;

  try {
    const response = await ticketService.cancelTicket(ticketId);

    toast.success(response.data.message || "Bilet başarıyla iptal edildi. 🗑️");

    // İptal edilen bileti listeden kaldır
    tickets.value = tickets.value.filter((t) => t.ticketId !== ticketId);
    selectedTicketId.value = null; // Modalı kapat
  } catch (error) {
    console.error("Bilet iptal hatası:", error);
    const errorMessage =
      error.response?.data?.message ||
      error.response?.data ||
      "Bilet iptal edilirken bir hata oluştu.";

    toast.error(errorMessage);
  } finally {
    cancelling.value = false;
  }
};

onMounted(() => {
  fetchMyTickets();
});
</script>
