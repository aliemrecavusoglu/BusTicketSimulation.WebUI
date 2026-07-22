<template>
  <div>
    <nav class="navbar navbar-expand-lg navbar-dark bg-dark shadow">
      <div class="container">
        <a class="navbar-brand fw-bold text-primary" href="#">
          <i class="bi bi-bus-front-fill me-2"></i>BiletOtomasyon
        </a>
      </div>
    </nav>

    <div class="container my-5">
      <div class="row">
        <div class="col-lg-8">
          <h2 class="mb-3 fw-bold text-dark">Aktif Otobüs Seferleri</h2>

          <!-- Yükleniyor Durumu -->
          <div v-if="loading" class="text-center my-5">
            <div class="spinner-border text-primary" role="status"></div>
            <p class="mt-2 text-muted">Seferler yükleniyor...</p>
          </div>

          <!-- Seferler Listesi -->
          <div v-else class="row g-4">
            <div class="col-md-6" v-for="trip in trips" :key="trip.id">
              <div class="card h-100 shadow-sm border-1">
                <div class="card-body">
                  <div
                    class="d-flex justify-content-between align-items-center mb-3"
                  >
                    <span class="badge bg-primary px-3 py-2"
                      >Sefer - {{ trip.busPlateNumber }}</span
                    >
                    <span class="fw-bold text-success fs-5"
                      >{{ trip.price }} ₺</span
                    >
                  </div>
                  <h5 class="card-title fw-bold text-dark">
                    {{ trip.from }} ➡ {{ trip.to }}
                  </h5>
                  <p class="card-text text-muted mb-1">
                    <i class="bi bi-clock me-2"></i>Saat:
                    {{ formatTheTime(trip.departureTime) }}
                  </p>
                  <p class="card-text text-muted">
                    <i class="bi bi-calendar-event me-2"></i>Tarih:
                    {{ formatTheDate(trip.departureTime) }}
                  </p>
                </div>
                <div class="card-footer bg-transparent border-0 pb-3">
                  <button
                    class="btn btn-outline-primary w-100 fw-bold"
                    @click="handleSelectTrip(trip)"
                  >
                    Koltuk Seç
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div class="col-lg-4">
          <SeatSelection
            ref="seatSelectionRef"
            :tripId="activeTripId"
            :seat-count="activeSeatCount"
            :bus-type="activeBusType"
            :occupiedSeats="activeTrip?.soldSeats || []"
            v-if="activeTripId !== null"
            @notify="showNotification"
          />
          <!--:occupiedSeats="activeTrip?.soldSeats || []" ile sadece seçilen sefere ait koltuklar gösterilir -->

          <div
            class="card shadow-sm border-0 p-4 mt-5 text-center text-muted bg-light"
            v-else
          >
            <i class="bi bi-info-circle fs-1 text-primary mb-2"></i>
            <p class="mb-0">
              Koltuk planını görebilmek için lütfen sol taraftan bir sefer
              seçiniz.
            </p>
          </div>
        </div>
      </div>
    </div>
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
import { ref, onMounted } from "vue";
import api from "./services/api";
import SeatSelection from "./components/seatSelection.vue";

const trips = ref([]);
const loading = ref(true);
const activeTripId = ref(null);
const activeSeatCount = ref(40);
const activeBusType = ref("2+2");
const activeTrip = ref(null); //Seçilen seferin tüm verisini (biletler dahil) tutar
const seatSelectionRef = ref(null); //seatSelection.vue bileşenine erişmek için referans köprüsü

//Sayfa tarayıcıda yüklendiğinde otomatik olarak çalışan fonksiyon
onMounted(async () => {
  try {
    const response = await api.get("/trip"); //Backend seferler endpointine GET isteği atılıyor
    trips.value = response.data;

    if (response.data.length > 0) {
      console.log("Backend'den gelen ilk sefer verisi:", response.data[0]);
    }
  } catch (error) {
    console.error("Seferler alınırken bir hata oluştu:", error);
  } finally {
    loading.value = false;
  }
});

//Tarih formatlama
const formatTheDate = (dt) => {
  if (!dt) return "";
  const date = new Date(dt);
  return date.toLocaleDateString("tr-TR");
};

//Saat formatlama
const formatTheTime = (dt) => {
  if (!dt) return "";
  const time = new Date(dt);
  return time.toLocaleTimeString("tr-TR", {
    hour: "2-digit",
    minute: "2-digit",
  });
};

//1. fonksiyon: Seçilen seferin ID'sini ayarlama
const setTripId = (trip) => {
  activeTripId.value = trip.id;
};

//2. fonksiyon: Koltuk sayısını ayarlama
const setSeatCount = (trip) => {
  if (
    trip.seatCount !== undefined &&
    trip.seatCount !== null &&
    trip.seatCount > 0
  ) {
    activeSeatCount.value = trip.seatCount;
  } else {
    activeSeatCount.value = 40; // Varsayılan koltuk sayısı
  }
};

//3. fonksiyon: Otobüs tipini ayarlama
const setBusType = (trip) => {
  activeBusType.value = trip.busType || "2+2"; // Varsayılan otobüs tipi
};

//Ana fonksiyon
const handleSelectTrip = (trip) => {
  activeTrip.value = trip; //Seçilen seferin tüm verisini sakla
  setTripId(trip);
  setSeatCount(trip);
  setBusType(trip);

  //Başka bir sefere tıklandığı an, eski seferden kalan geçici seçim havuzlarını sıfırlıyoruz
  if (seatSelectionRef.value) {
    seatSelectionRef.value.clearSelection();
  }
};

//Toast bildirim durumunu tutan reaktif nesne
const toast = ref({
  show: false,
  message: "",
  type: "success", // 'success' veya 'error'
});

const showNotification = (message, type = "success") => {
  toast.value.message = message;
  toast.value.type = type;
  toast.value.show = true;

  // 5 saniye sonra bildirimi otomatik olarak gizle
  setTimeout(() => {
    toast.value.show = false;
  }, 5000);
};

//Alt bileşenlerin(seatSelection.vue) bu fonksiyona erişebilmesi için expose ediyoruz
defineExpose({
  showNotification,
});
</script>
