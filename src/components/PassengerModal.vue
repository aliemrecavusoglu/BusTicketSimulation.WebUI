<template>
  <div
    v-if="show"
    class="modal fade show d-block"
    tabindex="-1"
    style="background-color: rgba(0, 0, 0, 0.6); overflow-y: auto"
  >
    <div class="modal-dialog modal-dialog-centered modal-lg">
      <div class="modal-content border-0 shadow-lg rounded-4 overflow-hidden">
        <div class="modal-header bg-primary text-white py-3">
          <h5 class="modal-title fw-bold">
            <i class="bi bi-people-fill me-2"></i>Yolcu Bilgileri
          </h5>
          <button
            type="button"
            class="btn-close btn-close-white"
            @click="emit('close')"
          ></button>
        </div>

        <div class="modal-body p-4 bg-light">
          <form @submit.prevent="proceedToPayment">
            <!-- Seçilen her koltuk için döngü ile form oluşturuluyor -->
            <div
              v-for="(seat, index) in passengers"
              :key="seat.seatNumber"
              class="card border-0 shadow-sm mb-4"
            >
              <div
                class="card-header bg-white border-bottom py-3 d-flex justify-content-between align-items-center"
              >
                <h6 class="mb-0 fw-bold text-primary">
                  {{ index + 1 }}. Yolcu Bilgileri
                </h6>
                <span
                  class="badge"
                  :class="seat.gender === 'Erkek' ? 'bg-primary' : 'bg-danger'"
                >
                  Koltuk: #{{ seat.seatNumber }} ({{ seat.gender }})
                </span>
              </div>

              <div class="card-body row g-3">
                <div class="col-md-6">
                  <label class="form-label small fw-bold text-muted"
                    >Ad <span class="text-danger">*</span></label
                  >
                  <input
                    v-model="seat.firstName"
                    @input="seat.firstName = seat.firstName.replace(/[^a-zA-ZçğıöşüÇĞİÖŞÜ\s]/g, '')"
                    type="text"
                    class="form-control"
                    required
                    placeholder="Yolcunun Adı"
                  />
                </div>

                <div class="col-md-6">
                  <label class="form-label small fw-bold text-muted"
                    >Soyad <span class="text-danger">*</span></label
                  >
                  <input
                    v-model="seat.lastName"
                    @input="seat.lastName = seat.lastName.replace(/[^a-zA-ZçğıöşüÇĞİÖŞÜ\s]/g, '')"
                    type="text"
                    class="form-control"
                    required
                    placeholder="Yolcunun Soyadı"
                  />
                </div>

                <div class="col-md-6">
                  <label class="form-label small fw-bold text-muted"
                    >T.C. Kimlik No <span class="text-danger">*</span></label
                  >
                  <input
                    v-model="seat.tcIdentity"
                    type="text"
                    class="form-control"
                    required
                    maxlength="11"
                    minlength="11"
                    placeholder="11 Haneli TC Kimlik No"
                    @input="
                      seat.tcIdentity = seat.tcIdentity.replace(/\D/g, '')
                    "
                  />
                </div>

                <!-- Sadece 1. Yolcu İçin İletişim Bilgileri (Bilet sahibi) -->
                <template v-if="index === 0">
                  <div class="col-md-6">
                    <label class="form-label small fw-bold text-muted"
                      >Telefon <span class="text-danger">*</span></label
                    >
                    <input
                      v-model="seat.phone"
                      @input="formatPhoneNumber(seat, $event)"
                      type="tel"
                      class="form-control"
                      required
                      maxlength="13"
                      placeholder="5XX XXX XX XX"
                    />
                  </div>
                </template>
              </div>
            </div>

            <div class="d-flex gap-2 justify-content-end mt-2">
              <button
                type="button"
                class="btn btn-outline-secondary fw-bold"
                @click="emit('close')"
              >
                Geri Dön
              </button>
              <button type="submit" class="btn btn-success fw-bold px-4">
                Bilgileri Onayla ve Ödemeye Geç
                <i class="bi bi-arrow-right-short"></i>
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, watch } from "vue";

const props = defineProps({
  show: { type: Boolean, default: false },
  selectedSeats: { type: Array, default: () => [] },
});

const emit = defineEmits(["close", "proceed-payment"]);

//Yolcu verilerini tutacağımız reaktif dizi
const passengers = ref([]);

//Modal açıldığında veya koltuklar değiştiğinde passenger listesini oluştur
watch(
  () => props.show,
  (newVal) => {
    if (newVal) {
      //Props'tan gelen verileri yeni bir yapıya kopyalıyoruz
      passengers.value = props.selectedSeats.map((seat) => ({
        seatNumber: seat.seatNumber,
        gender: seat.gender,
        firstName: "",
        lastName: "",
        tcIdentity: "",
        phone: "",
      }));
    }
  },
);

//Telefon numarasını formatlayan fonksiyon
const formatPhoneNumber = (seat, event) => {
  //Sadece rakamları al
  let value = event.target.value.replace(/\D/g, "");

  //Eğer kullanıcı numaraya 0 yazarak başlarsa, o sıfırı otomatik sil
  if (value.startsWith("0")) {
    value = value.substring(1);
  }

  //Maksimum 10 rakam girilmesine izin ver
  if (value.length > 10) {
    value = value.substring(0, 10);
  }

  //Rakamları gruplara ayırarak boşluk ekle (3 + 3 + 2 + 2)
  let formattedValue = "";
  if (value.length > 0) {
    formattedValue += value.substring(0, 3);
  }
  if (value.length > 3) {
    formattedValue += " " + value.substring(3, 6);
  }
  if (value.length > 6) {
    formattedValue += " " + value.substring(6, 8);
  }
  if (value.length > 8) {
    formattedValue += " " + value.substring(8, 10);
  }

  //Oluşturulan formatlı metni yolcunun telefon değişkenine eşitle
  seat.phone = formattedValue;
};

const proceedToPayment = () => {
  //1. Yolcunun telefon numarasını al (Ana iletişim numarası)
  const primaryPhone = passengers.value[0].phone;

  //Tüm yolcuları dön ve telefonu boş olanlara (yani 2., 3. yolculara) bu numarayı kopyala
  passengers.value.forEach((passenger) => {
    if (!passenger.phone) {
      passenger.phone = primaryPhone;
    }
  });

  //Verileri üst bileşene (SeatSelection.vue) gönder
  emit("proceed-payment", passengers.value);
};
</script>
