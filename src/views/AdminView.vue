<template>
    <div class="container my-4">
        <!-- Yönetim paneli üst başlık -->
        <div class="d-flex justify-content-between align-items-center mb-4">
            <div>
                <h3 class="fw-bold text-dark mb-1">
                    <i class="bi bi-shield-lock-fill text-warning me-2"></i>Yönetim Paneli (Admin)
                </h3>
                <p class="text-muted mb-0">
                    Otobüs filosunu ve aktif sefer planlamasını bu ekrandan yönetebilirsiniz.
                </p>
            </div>
            <span class="badge bg-dark text-warning px-3 py-2 fs-6">
                <i class="bi bi-person-badge me-1"></i>Yetki: Admin
            </span>
        </div>

        <div class="row g-4">
            <!-- Sol taraf: Yeni otobüs tanımlama ve filo listesi -->
            <div class="col-12 col-lg-5">
                <div class="card shadow-sm border-0 rounded-3 mb-4">
                    <div class="card-header bg-dark text-white fw-bold py-3">
                        <i class="bi bi-bus-front me-2 text-warning"></i>Yeni Otobüs Tanımla
                    </div>
                    <div class="card-body p-4">
                        <form @submit.prevent="handleCreateBus">
                            <div class="mb-3">
                                <label class="form-label fw-semibold text-muted">Plaka Numarası</label>
                                <input type="text" class="form-control" v-model="busForm.plateNumber"
                                    placeholder="Örn: 34 TRV 2026" required />
                            </div>

                            <div class="row g-2 mb-3">
                                <div class="col-6">
                                    <label class="form-label fw-semibold text-muted">Koltuk Düzeni</label>
                                    <select class="form-select" v-model="busForm.busType" required>
                                        <option value="2+1">2+1 (Rahat Hat)</option>
                                        <option value="2+2">2+2 (Standart)</option>
                                    </select>
                                </div>
                                <div class="col-6">
                                    <label class="form-label fw-semibold text-muted">Koltuk Sayısı</label>
                                    <input type="number" class="form-control" v-model.number="busForm.seatCount"
                                        min="10" max="60" required />
                                </div>
                            </div>

                            <button type="submit" class="btn btn-dark w-100 fw-bold py-2" :disabled="busSubmitting">
                                <i class="bi bi-plus-circle me-1 text-warning"></i>
                                {{ busSubmitting ? "Ekleniyor..." : "Otobüsü Kaydet" }}
                            </button>
                        </form>
                    </div>
                </div>

                <!-- Kayıtlı otobüsler listesi -->
                <div class="card shadow-sm border-0 rounded-3">
                    <div class="card-header bg-light fw-bold text-dark py-3 d-flex justify-content-between">
                        <span><i class="bi bi-list-ul me-2 text-primary"></i>Kayıtlı Otobüsler</span>
                        <span class="badge bg-primary">{{ buses.length }} Araç</span>
                    </div>
                    <div class="card-body p-0">
                        <div v-if="loadingBuses" class="text-center p-4 text-muted">Yükleniyor...</div>
                        <div v-else-if="buses.length === 0" class="text-center p-4 text-muted">
                            Henüz kayıtlı otobüs bulunmuyor.
                        </div>
                        <ul v-else class="list-group list-group-flush">
                            <li v-for="bus in buses" :key="bus.id"
                                class="list-group-item d-flex justify-content-between align-items-center py-3 px-4">
                                <div>
                                    <span class="fw-bold text-dark">{{ bus.plateNumber }}</span>
                                    <small class="d-block text-muted">
                                        Düzen: {{ bus.busType }} • {{ bus.seatCount }} Koltuk
                                    </small>
                                </div>
                                <span
                                    class="badge bg-success-subtle text-success border border-success-subtle px-2 py-1">
                                    Aktif Filo
                                </span>
                            </li>
                        </ul>
                    </div>
                </div>
            </div>

            <!-- Sağ taraf: Yeni sefer oluşturma ve aktif seferler tablosu -->
            <div class="col-12 col-lg-7">
                <div class="card shadow-sm border-0 rounded-3 mb-4">
                    <div class="card-header bg-primary text-white fw-bold py-3">
                        <i class="bi bi-calendar-plus me-2"></i>Yeni Sefer Oluştur
                    </div>
                    <div class="card-body p-4">
                        <form @submit.prevent="handleCreateTrip">
                            <div class="row g-3 mb-3">
                                <div class="col-md-6">
                                    <label class="form-label fw-semibold text-muted">Kalkış Şehri (Nereden)</label>
                                    <input type="text" class="form-control" v-model="tripForm.from"
                                        placeholder="Örn: Kayseri" required />
                                </div>
                                <div class="col-md-6">
                                    <label class="form-label fw-semibold text-muted">Varış Şehri (Nereye)</label>
                                    <input type="text" class="form-control" v-model="tripForm.to"
                                        placeholder="Örn: Ankara" required />
                                </div>
                            </div>

                            <div class="row g-3 mb-3">
                                <div class="col-md-6">
                                    <label class="form-label fw-semibold text-muted">Kalkış Tarih ve Saati</label>
                                    <input type="datetime-local" class="form-control" v-model="tripForm.departureTime"
                                        required />
                                </div>
                                <div class="col-md-6">
                                    <label class="form-label fw-semibold text-muted">Bilet Fiyatı (₺)</label>
                                    <input type="number" class="form-control" v-model.number="tripForm.price" min="1"
                                        step="0.01" placeholder="Örn: 450" required />
                                </div>
                            </div>

                            <div class="mb-3">
                                <label class="form-label fw-semibold text-muted">Seferi Yapacak Otobüs</label>
                                <select class="form-select" v-model="tripForm.busId" required>
                                    <option value="" disabled>Listeden otobüs seçiniz...</option>
                                    <option v-for="bus in buses" :key="bus.id" :value="bus.id">
                                        {{ bus.plateNumber }} ({{ bus.busType }} - {{ bus.seatCount }} Koltuk)
                                    </option>
                                </select>
                            </div>

                            <button type="submit" class="btn btn-primary w-100 fw-bold py-2"
                                :disabled="tripSubmitting || buses.length === 0">
                                <i class="bi bi-check2-circle me-1"></i>
                                {{ tripSubmitting ? "Sefer Yayınlanıyor..." : "Seferi Yayınla" }}
                            </button>
                        </form>
                    </div>
                </div>

                <!-- Yayındaki aktif seferler tablosu -->
                <div class="card shadow-sm border-0 rounded-3">
                    <div class="card-header bg-light fw-bold text-dark py-3 d-flex justify-content-between">
                        <span><i class="bi bi-signpost-split me-2 text-primary"></i>Yayındaki Aktif Seferler</span>
                        <span class="badge bg-dark">{{ trips.length }} Sefer</span>
                    </div>
                    <div class="card-body p-0">
                        <div v-if="loadingTrips" class="text-center p-4 text-muted">Seferler yükleniyor...</div>
                        <div v-else-if="trips.length === 0" class="text-center p-4 text-muted">
                            Yayında aktif sefer bulunmuyor.
                        </div>
                        <div v-else class="table-responsive">
                            <table class="table table-hover align-middle mb-0">
                                <thead class="table-light">
                                    <tr>
                                        <th class="ps-3">Güzergah</th>
                                        <th>Plaka</th>
                                        <th>Tarih / Saat</th>
                                        <th>Fiyat</th>
                                        <th class="text-end pe-3">İşlem</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    <tr v-for="trip in trips" :key="trip.id">
                                        <td class="ps-3 fw-bold text-dark">
                                            {{ trip.from }} <i class="bi bi-arrow-right text-primary mx-1"></i> {{
                                                trip.to }}
                                        </td>
                                        <td>
                                            <span class="badge bg-secondary">{{ trip.busPlateNumber }}</span>
                                        </td>
                                        <td class="small text-muted">
                                            {{ formatDateTime(trip.departureTime) }}
                                        </td>
                                        <td class="fw-bold text-success">{{ trip.price }} ₺</td>
                                        <td class="text-end pe-3">
                                            <button class="btn btn-outline-danger btn-sm"
                                                @click="handleDeleteTrip(trip.id)" title="Seferi Sil">
                                                <i class="bi bi-trash"></i> Sil
                                            </button>
                                        </td>
                                    </tr>
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </div>
</template>

<script setup>
import { ref, onMounted, inject } from "vue";
import api from "../services/api";

//App.vue'dan bildirim fonksiyonunu alıyoruz
const showNotification = inject("showNotification");

const buses = ref([]);
const trips = ref([]);
const loadingBuses = ref(true);
const loadingTrips = ref(true);
const busSubmitting = ref(false);
const tripSubmitting = ref(false);

//Yeni otobüs form verileri
const busForm = ref({
    plateNumber: "",
    busType: "2+1",
    seatCount: 37,
});

//Yeni sefer form verileri
const tripForm = ref({
    from: "",
    to: "",
    departureTime: "",
    price: 450,
    busId: "",
});

//Sistemdeki kayıtlı otobüsleri API'den çeker
const fetchBuses = async () => {
    loadingBuses.value = true;
    try {
        const res = await api.get("/bus");
        buses.value = res.data;
        if (buses.value.length > 0 && !tripForm.value.busId) {
            tripForm.value.busId = buses.value[0].id;
        }
    } catch (err) {
        console.error("Otobüs listesi alınamadı:", err);
        showNotification("Otobüs listesi yüklenirken hata oluştu!", "error");
    } finally {
        loadingBuses.value = false;
    }
};

//Aktif seferleri API'den çeker
const fetchTrips = async () => {
    loadingTrips.value = true;
    try {
        const res = await api.get("/trip");
        trips.value = res.data;
    } catch (err) {
        console.error("Sefer listesi alınamadı:", err);
    } finally {
        loadingTrips.value = false;
    }
};

//Sayfa yüklendiğinde otobüs ve sefer listelerini getirir
onMounted(() => {
    fetchBuses();
    fetchTrips();
});

//Yeni otobüs kaydı oluşturma fonksiyonu
const handleCreateBus = async () => {
    busSubmitting.value = true;
    try {
        await api.post("/bus", {
            plateNumber: busForm.value.plateNumber.trim().toUpperCase(),
            busType: busForm.value.busType,
            seatCount: Number(busForm.value.seatCount),
        });
        showNotification("Otobüs başarıyla eklendi!", "success");
        busForm.value.plateNumber = "";
        await fetchBuses();
    } catch (err) {
        const rawMsg = err.response?.data;
        const msg =
            typeof rawMsg === "string" && rawMsg.length < 150
                ? rawMsg
                : "Otobüs eklenirken bir hata oluştu!";
        showNotification(msg, "error");
    } finally {
        busSubmitting.value = false;
    }
};

//Yeni sefer yayınlama fonksiyonu
const handleCreateTrip = async () => {
    tripSubmitting.value = true;
    try {
        await api.post("/trip", {
            from: tripForm.value.from.trim(),
            to: tripForm.value.to.trim(),
            departureTime: new Date(tripForm.value.departureTime).toISOString(),
            price: Number(tripForm.value.price),
            busId: tripForm.value.busId,
        });
        showNotification("Yeni sefer başarıyla yayınlandı!", "success");
        tripForm.value.from = "";
        tripForm.value.to = "";
        tripForm.value.departureTime = "";
        await fetchTrips();
    } catch (err) {
        const rawMsg = err.response?.data;
        const msg =
            typeof rawMsg === "string" && rawMsg.length < 150
                ? rawMsg
                : "Sefer oluşturulurken bir hata oluştu!";
        showNotification(msg, "error");
    } finally {
        tripSubmitting.value = false;
    }
};

//Seçilen seferi silme fonksiyonu
const handleDeleteTrip = async (tripId) => {
    if (!confirm("Bu seferi silmek istediğinize emin misiniz?")) return;
    try {
        await api.delete(`/trip/${tripId}`);
        showNotification("Sefer başarıyla silindi!", "success");
        await fetchTrips();
    } catch (err) {
        const rawMsg = err.response?.data;
        const msg =
            typeof rawMsg === "string" && rawMsg.length < 150
                ? rawMsg
                : "Sefer silinirken bir hata oluştu!";
        showNotification(msg, "error");
    }
};

//Tarih ve saat bilgisini okunabilir formata çevirir
const formatDateTime = (dt) => {
    if (!dt) return "";
    const d = new Date(dt);
    return `${d.toLocaleDateString("tr-TR")} ${d.toLocaleTimeString("tr-TR", {
        hour: "2-digit",
        minute: "2-digit",
    })}`;
};
</script>