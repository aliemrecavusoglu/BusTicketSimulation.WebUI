<template>
  <div class="container my-4">
    <!-- SEFER ARAMA VE FİLTRELEME PANELİ -->
    <div class="card shadow-sm border-0 p-4 mb-4 bg-white rounded-3">
      <h4 class="mb-3 fw-bold text-dark">
        <i class="bi bi-search me-2 text-primary"></i>Otobüs Seferi Ara
      </h4>
      <div class="row g-3">
        <div class="col-12 col-lg-3">
          <label class="form-label fw-semibold text-muted">Nereden</label>
          <select class="form-select" v-model="searchQuery.from">
            <option value="">Tüm Kalkış Noktaları</option>
            <option v-for="city in uniqueCities" :key="city" :value="city">
              {{ city }}
            </option>
          </select>
        </div>

        <div class="col-12 col-lg-3">
          <label class="form-label fw-semibold text-muted">Nereye</label>
          <select class="form-select" v-model="searchQuery.to">
            <option value="">Tüm Varış Noktaları</option>
            <option v-for="city in uniqueCities" :key="city" :value="city">
              {{ city }}
            </option>
          </select>
        </div>

        <div class="col-12 col-lg-3">
          <label class="form-label fw-semibold text-muted">Tarih</label>
          <input type="date" class="form-control" v-model="searchQuery.date" />
        </div>

        <!-- Arama Butonu ve Sıfırlama (Mobilde dikey, bilgisayarada yan yana) -->
        <div class="col-12 col-lg-3 d-flex align-items-end gap-2">
          <button
            class="btn btn-primary w-100 fw-bold py-2"
            @click="filterTrips"
          >
            <i class="bi bi-filter me-1"></i>Sefer Ara
          </button>
          <button
            class="btn btn-outline-secondary py-2"
            @click="resetFilter"
            title="Filtreyi Temizle"
          >
            <i class="bi bi-arrow-counterclockwise"></i>
          </button>
        </div>
      </div>
    </div>

    <!-- ANA İÇERİK ALANI (Seferler ve Koltuk Seçimi) -->
    <div class="row g-4">
      <!-- Sol Taraf: Seferler Listesi -->
      <div class="col-12 col-lg-7 order-2 order-lg-1">
        <h2 class="mb-3 fw-bold text-dark">
          {{ isSearched ? "Arama Sonuçları" : "Aktif Otobüs Seferleri" }}
        </h2>

        <!-- Yükleniyor Durumu -->
        <div v-if="loading" class="text-center my-5">
          <div class="spinner-border text-primary" role="status"></div>
          <p class="mt-2 text-muted">Seferler yükleniyor...</p>
        </div>

        <!-- Sefer Bulunamadı Uyarısı -->
        <div
          v-else-if="filteredTrips.length === 0"
          class="alert alert-warning text-center p-4 shadow-sm"
        >
          <i class="bi bi-exclamation-triangle fs-3 d-block mb-2"></i>
          Aradığınız kriterlere uygun aktif sefer bulunamadı.
        </div>

        <!-- Seferler Listesi -->
        <div v-else class="row g-3">
          <!-- Sefer seçiliyken kartlar tek sütun, seçili değilken geniş ekranda 2 sütun olur -->
          <div
            class="col-12 col-md-6"
            v-for="trip in filteredTrips"
            :key="trip.id"
          >
            <div
              class="card h-100 shadow-sm border-1"
              :class="{ 'border-primary border-2': activeTripId === trip.id }"
            >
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
                  class="btn w-100 fw-bold d-flex align-items-center justify-content-center gap-2"
                  :class="
                    activeTripId === trip.id
                      ? 'btn-success'
                      : 'btn-outline-primary'
                  "
                  @click="handleSelectTrip(trip)"
                >
                  <i
                    :class="
                      activeTripId === trip.id
                        ? 'bi bi-check-circle-fill'
                        : 'bi bi-bus-front'
                    "
                  ></i>
                  <span>{{
                    activeTripId === trip.id ? "Sefer Seçildi" : "Koltuk Seç"
                  }}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Sağ Taraf: Koltuk Seçimi Bileşeni -->
      <div
        class="col-12 col-lg-5 order-1 order-lg-2 mb-4 mb-lg-0"
        id="seat-selection-area"
      >
        <SeatSelection
          v-if="activeTripId !== null"
          ref="seatSelectionRef"
          :tripId="activeTripId"
          :seat-count="activeSeatCount"
          :bus-type="activeBusType"
          :occupiedSeats="activeTrip?.soldSeats || []"
          @notify="showNotification"
          @tickets-purchased="updateSoldSeats"
        />
        <!--:occupiedSeats="activeTrip?.soldSeats || []" ile sadece seçilen sefere ait koltuklar gösterilir -->

        <div
          v-else
          class="card shadow-sm border-0 p-4 mt-lg-5 mt-0 text-center text-muted bg-light"
        >
          <i class="bi bi-info-circle fs-1 text-primary mb-2"></i>
          <p class="mb-0">
            Koltuk planını görebilmek için lütfen listeden bir sefer seçiniz.
          </p>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, inject, nextTick } from "vue";
import api from "../services/api";
import SeatSelection from "../components/SeatSelection.vue";

//App.vue'dan bildirim fonksiyonunu alıyoruz
const showNotification = inject("showNotification");

const trips = ref([]);
const filteredTrips = ref([]);
const loading = ref(true);
const isSearched = ref(false);

const activeTripId = ref(null);
const activeSeatCount = ref(40);
const activeBusType = ref("2+2");
const activeTrip = ref(null);

const seatSelectionRef = ref(null); //seatSelection.vue bileşenine erişmek için referans köprüsü

//Arama kriterleri nesnesi
const searchQuery = ref({
  from: "",
  to: "",
  date: "",
});

//Sayfa tarayıcıda yüklendiğinde otomatik olarak çalışan fonksiyon
onMounted(async () => {
  try {
    const response = await api.get("/trip");
    trips.value = response.data;
    filteredTrips.value = response.data; //Başlangıçta tüm seferler listelenir
  } catch (error) {
    console.error("Seferler alınırken bir hata oluştu:", error);
    showNotification("Seferler yüklenirken bir hata oluştu!", "error");
  } finally {
    loading.value = false;
  }
});

//Veritabanındaki seferlerden benzersiz şehir listesini türetir (Select kutuları için)
const uniqueCities = computed(() => {
  const cities = new Set(); //Set veri yapısı sayesinde tekrarlayan şehirler otomatik olarak elenir
  trips.value.forEach((trip) => {
    if (trip.from) cities.add(trip.from);
    if (trip.to) cities.add(trip.to);
  });
  return Array.from(cities).sort();
});

//Seferleri filtreleme fonksiyonu
const filterTrips = () => {
  isSearched.value = true;
  filteredTrips.value = trips.value.filter((trip) => {
    const matchesFrom =
      !searchQuery.value.from || trip.from === searchQuery.value.from;

    const matchesTo = !searchQuery.value.to || trip.to === searchQuery.value.to;

    let matchesDate = true;
    if (searchQuery.value.date) {
      const tripDateOnly = trip.departureTime
        ? trip.departureTime.split("T")[0]
        : "";
      matchesDate = tripDateOnly === searchQuery.value.date;
    }

    return matchesFrom && matchesTo && matchesDate;
  });
};

//Filtreyi sıfırlama
const resetFilter = () => {
  searchQuery.value = { from: "", to: "", date: "" };
  filteredTrips.value = trips.value;
  isSearched.value = false;
};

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

//Sefer Seçimi İşlemleri
const handleSelectTrip = async (trip) => {
  activeTrip.value = trip;
  activeTripId.value = trip.id;
  activeSeatCount.value = trip.seatCount > 0 ? trip.seatCount : 40;
  activeBusType.value = trip.busType || "2+2";

  //Başka bir sefere tıklandığında eski seçimleri temizle
  if (seatSelectionRef.value) {
    seatSelectionRef.value.clearSelection();
  }

  await nextTick(); //DOM güncellemesini bekle

  //Ekran genişliği 992px'den küçükse, koltuk seçim alanına kaydırma yap
  if (window.innerWidth < 992) {
    //Mobilde sefer seçildiğinde koltuk seçim alanına kaydırma
    const seatArea = document.getElementById("seat-selection-area");
    if (seatArea) {
      seatArea.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }
};

const updateSoldSeats = (newSeats) => {
  //Gelen veri yoksa veya liste değilse direkt durdur (çökmeyi engelle)
  if (!newSeats || !Array.isArray(newSeats)) return;

  if (activeTrip.value) {
    if (!activeTrip.value.soldSeats) {
      activeTrip.value.soldSeats = [];
    }

    //Gelen yeni satılan koltukları mevcut satılan koltuk listesine ekle
    newSeats.forEach((seat) => {
      activeTrip.value.soldSeats.push({
        seatNumber: seat.SeatNumber || seat.seatNumber,
        gender: seat.Gender || seat.gender,
      });
    });
  }
};
</script>

<style scoped>
/* MOBİL UYUMLULUK */
@media (max-width: 991px) {
  #seat-selection-area {
    margin-top: 30px;
    padding-top: 20px;
    border-top: 2px dashed #dee2e6;
  }
  .card-title {
    font-size: 1.15rem;
  }
  .fs-5 {
    font-size: 1.1rem !important;
  }
}

@media (max-width: 576px) {
  .btn-primary,
  .btn-outline-secondary {
    font-size: 0.95rem;
  }
  .card-body {
    padding: 1rem;
  }
}
</style>
