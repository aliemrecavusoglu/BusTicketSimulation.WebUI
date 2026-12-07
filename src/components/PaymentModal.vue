<template>
  <div
    v-if="show"
    class="modal fade show d-block"
    tabindex="-1"
    style="background-color: rgba(0, 0, 0, 0.6)"
  >
    <div class="modal-dialog modal-dialog-centered">
      <div class="modal-content border-0 shadow-lg rounded-4 overflow-hidden">
        <div class="modal-header bg-primary text-white py-3">
          <h5 class="modal-title fw-bold">
            <i class="bi bi-credit-card-2-front-fill me-2"></i>Ödeme Bilgileri
          </h5>
          <button
            type="button"
            class="btn-close btn-close-white"
            @click="emit('close')"
          ></button>
        </div>

        <div class="modal-body p-4 bg-white">
          <!-- Tutar Özeti -->
          <div
            class="bg-light p-3 rounded-3 mb-3 border d-flex justify-content-between align-items-center"
          >
            <div>
              <small class="text-muted d-block">Seçilen Koltuklar</small>
              <strong class="text-dark">
                {{ selectedSeats.map((s) => `#${s.seatNumber}`).join(", ") }}
              </strong>
            </div>
            <div class="text-end">
              <small class="text-muted d-block">Toplam Tutar</small>
              <strong class="text-success fs-5">
                {{ selectedSeats.length * ticketPrice }} TL
              </strong>
            </div>
          </div>

          <!-- Hata Uyarısı -->
          <div
            v-if="errorMessage"
            class="alert alert-danger py-2 small"
            role="alert"
          >
            <i class="bi bi-exclamation-triangle-fill me-1"></i>
            {{ errorMessage }}
          </div>

          <!-- Kredi Kartı Formu -->
          <form @submit.prevent="handlePayment">
            <div class="mb-3">
              <label class="form-label small fw-bold text-muted"
                >Kart Üzerindeki İsim</label
              >
              <input
                :value="cardHolder"
                @input="formatCardHolder"
                type="text"
                class="form-control"
                placeholder="Ad Soyad"
                required
              />
            </div>

            <div class="mb-3">
              <label class="form-label small fw-bold text-muted"
                >Kart Numarası</label
              >
              <input
                :value="cardNumber"
                @input="formatCardNumber"
                type="text"
                class="form-control"
                placeholder="1111 2222 3333 4444"
                maxlength="19"
                required
              />
            </div>

            <div class="row g-2 mb-3">
              <div class="col-6">
                <label class="form-label small fw-bold text-muted"
                  >Son Kullanma Tarihi</label
                >
                <input
                  :value="expireDate"
                  @input="formatExpireDate"
                  type="text"
                  class="form-control"
                  placeholder="AA/YY"
                  maxlength="5"
                  required
                />
              </div>
              <div class="col-6">
                <label class="form-label small fw-bold text-muted"
                  >CVC / CVV</label
                >
                <input
                  :value="cvc"
                  @input="formatCvc"
                  type="text"
                  class="form-control"
                  placeholder="123"
                  maxlength="3"
                  required
                />
              </div>
            </div>

            <div class="d-flex gap-2 justify-content-end mt-4">
              <button
                type="button"
                class="btn btn-outline-secondary fw-bold"
                @click="emit('close')"
              >
                İptal
              </button>
              <button
                type="submit"
                class="btn btn-success fw-bold px-4"
                :disabled="!isFormValid || isProcessing"
              >
                <span v-if="isProcessing">
                  <span class="spinner-border spinner-border-sm me-1"></span>
                  İşleniyor...
                </span>
                <span v-else>
                  <i class="bi bi-lock-fill me-1"></i> Ödemeyi Yap ve Bilet Al
                </span>
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from "vue";

const props = defineProps({
  show: { type: Boolean, default: false },
  selectedSeats: { type: Array, default: () => [] },
  ticketPrice: { type: Number, default: 500 },
});

const emit = defineEmits(["close", "payment-success"]);

const cardNumber = ref("");
const cardHolder = ref("");
const expireDate = ref("");
const cvc = ref("");
const isProcessing = ref(false);
const errorMessage = ref("");

//Kart Üzerindeki İsim Biçimlendirme
const formatCardHolder = (e) => {
  cardHolder.value = e.target.value.replace(/[^a-zA-ZçğıöşüÇĞİÖŞÜ\s]/g, "");
};

//Kart Numarası Biçimlendirme
const formatCardNumber = (e) => {
  let value = e.target.value.replace(/\D/g, ""); //Rakam dışındaki her şeyi sil
  if (value.length > 16) value = value.slice(0, 16); //Maksimum 16 hane
  cardNumber.value = value.replace(/(.{4})/g, "$1 ").trim(); //Her 4 hanede bir boşluk
};

//Son Kullanma Tarihi Biçimlendirme
const formatExpireDate = (e) => {
  let value = e.target.value.replace(/\D/g, ""); //Rakam dışındaki her şeyi sil
  if (value.length > 4) value = value.slice(0, 4); //Maksimum 4 hane (MMYY)

  if (value.length >= 3) {
    expireDate.value = value.slice(0, 2) + "/" + value.slice(2);
  } else {
    expireDate.value = value;
  }
};

// 3. CVC Biçimlendirme (Sadece 3 hane rakam almasını sağlar)
const formatCvc = (e) => {
  let value = e.target.value.replace(/\D/g, "");
  if (value.length > 3) value = value.slice(0, 3);
  cvc.value = value;
};

// 4. Doğrulama (Validation) Kuralları
const isFormValid = computed(() => {
  const rawCardNumber = cardNumber.value.replace(/\s/g, "");
  const [month, year] = expireDate.value.split("/");

  //Kart Numarası: Tam 16 haneli rakam olmalı
  const isCardValid = rawCardNumber.length === 16;

  //Kart Üzerindeki İsim: En az 3 karakter ve sadece harf/boşluk olmalı
  const isNameValid =
    cardHolder.value.trim().length >= 3 &&
    /^[a-zA-ZçğıöşüÇĞİÖŞÜ\s]+$/.test(cardHolder.value.trim());

  //CVC: Tam 3 haneli rakam olmalı
  const isCvcValid = cvc.value.length === 3;

  //Tarih Kontrolü (Ay 01-12 arasında olmalı, yıl geçerli olmalı)
  let isDateValid = false;
  if (month && year && expireDate.value.length === 5) {
    const m = parseInt(month, 10);
    const y = parseInt(year, 10);

    // Geçerli tarihi alıyoruz
    const currentDate = new Date();
    const currentYear = currentDate.getFullYear() % 100;
    const currentMonth = currentDate.getMonth() + 1;

    if (m >= 1 && m <= 12) {
      //Yıl gelecekteyse veya (yıl bu yılsa ve ay, mevcut aydan küçük değilse) geçerlidir
      if (y > currentYear || (y === currentYear && m >= currentMonth)) {
        isDateValid = true;
      }
    }
  }

  return isCardValid && isNameValid && isCvcValid && isDateValid;
});

const handlePayment = () => {
  errorMessage.value = "";

  if (!isFormValid.value) {
    errorMessage.value =
      "Lütfen tüm kart bilgilerini doğru formatta doldurunuz!";
    return;
  }

  isProcessing.value = true;

  //Ödeme başarılı olduğunda ana bileşene haber veriyoruz
  setTimeout(() => {
    isProcessing.value = false;
    emit("payment-success");

    //Form alanlarını sıfırla
    cardNumber.value = "";
    cardHolder.value = "";
    expireDate.value = "";
    cvc.value = "";
  }, 1000);
};
</script>