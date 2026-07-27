<template>
  <div class="card shadow-sm border-1 p-4 mt-5 bg-light">
    <h4 class="text-center mb-4 fw-bold text-dark">
      <i class="bi bi-grid-3x3-gap-fill me-2"></i>Koltuk Seçimi
    </h4>

    <div
      class="bus-container mx-auto p-3 border border-2 border-secondary rounded-3 bg-white shadow-inner"
      style="max-width: 280px"
    >
      <div
        class="d-flex justify-content-between align-items-center border-bottom pb-3 mb-4 text-muted"
      >
        <small class="fw-bold"><i class="bi bi-person-badge"></i> Şoför</small>
        <small class="fw-bold">Kapı <i class="bi bi-door-open-fill"></i></small>
      </div>

      <div
        class="row g-2 mb-2 align-items-center justify-content-center text-nowrap"
        v-for="row in totalRows"
        :key="row"
      >
        <!-- Sol 1. Koltuk -->
        <div :class="safeBusType === '2+1' ? 'col-3 px-1' : 'col-2 px-1'">
          <button
            v-if="getSeatNumber(row, 1) <= seatCount"
            class="btn btn-sm w-100 fw-bold seat-btn text-center p-2"
            style="min-height: 34px; font-size: 12px"
            :disabled="
              props.occupiedSeats?.some(
                (s) => s.seatNumber === getSeatNumber(row, 1),
              )
            "
            :class="getSeatButtonClass(getSeatNumber(row, 1))"
            @click="handleSeatClick(getSeatNumber(row, 1))"
          >
            {{ getSeatNumber(row, 1) }}
          </button>
        </div>

        <!-- Sol 2. Koltuk (2+1 olduğu zaman gizlenir)-->
        <div class="col-2 px-1" v-if="safeBusType === '2+2'">
          <button
            v-if="getSeatNumber(row, 2) <= seatCount"
            class="btn btn-sm w-100 fw-bold seat-btn text-center p-2"
            style="min-height: 34px; font-size: 12px"
            :disabled="
              props.occupiedSeats?.some(
                (s) => s.seatNumber === getSeatNumber(row, 2),
              )
            "
            :class="getSeatButtonClass(getSeatNumber(row, 2))"
            @click="handleSeatClick(getSeatNumber(row, 2))"
          >
            {{ getSeatNumber(row, 2) }}
          </button>
        </div>

        <!-- Koridor -->
        <div
          class="col-3 px-1 text-center text-muted text-uppercase"
          style="font-size: 9px; letter-spacing: 0.5px"
        >
          <span
            class="d-block border-start border-end py-1 bg-light text-truncate"
            >Koridor</span
          >
        </div>

        <!-- Sağ 1. Koltuk -->
        <div :class="safeBusType === '2+1' ? 'col-3 px-1' : 'col-2 px-1'">
          <button
            v-if="
              getSeatNumber(row, safeBusType === '2+1' ? 2 : 3) <= seatCount
            "
            class="btn btn-sm w-100 fw-bold seat-btn text-center p-2"
            style="min-height: 34px; font-size: 12px"
            :disabled="
              props.occupiedSeats?.some(
                (s) =>
                  s.seatNumber ===
                  getSeatNumber(row, safeBusType === '2+1' ? 2 : 3),
              )
            "
            :class="
              getSeatButtonClass(
                getSeatNumber(row, safeBusType === '2+1' ? 2 : 3),
              )
            "
            @click="
              handleSeatClick(getSeatNumber(row, safeBusType === '2+1' ? 2 : 3))
            "
          >
            {{ getSeatNumber(row, safeBusType === "2+1" ? 2 : 3) }}
          </button>
        </div>

        <!-- Sağ 2. Koltuk -->
        <div :class="safeBusType === '2+1' ? 'col-3 px-1' : 'col-2 px-1'">
          <button
            v-if="
              getSeatNumber(row, safeBusType === '2+1' ? 3 : 4) <= seatCount
            "
            class="btn btn-sm w-100 fw-bold seat-btn text-center p-2"
            style="min-height: 34px; font-size: 12px"
            :disabled="
              props.occupiedSeats?.some(
                (s) =>
                  s.seatNumber ===
                  getSeatNumber(row, safeBusType === '2+1' ? 3 : 4),
              )
            "
            :class="
              getSeatButtonClass(
                getSeatNumber(row, safeBusType === '2+1' ? 3 : 4),
              )
            "
            @click="
              handleSeatClick(getSeatNumber(row, safeBusType === '2+1' ? 3 : 4))
            "
          >
            {{ getSeatNumber(row, safeBusType === "2+1" ? 3 : 4) }}
          </button>
        </div>
      </div>
    </div>

    <div
      v-if="activeSeat"
      class="mt-4 p-3 border rounded-3 bg-white text-center shadow-sm"
      style="max-width: 280px; margin: 0 auto"
    >
      <h6 class="fw-bold mb-3 text-secondary" style="font-size: 14px">
        <i class="bi bi-person-check-fill me-2"></i>#{{ activeSeat }} Numaralı
        Koltuk Cinsiyeti
      </h6>

      <div class="d-flex justify-content-center gap-2">
        <button
          class="btn btn-primary btn-sm fw-bold px-3 py-2 d-flex align-items-center"
          @click="selectGenderAndSave('Erkek')"
        >
          <span class="me-1">👨</span> Erkek
        </button>

        <button
          class="btn btn-danger btn-sm fw-bold px-3 py-2 d-flex align-items-center"
          @click="selectGenderAndSave('Kadın')"
        >
          <span class="me-1">👩</span> Kadın
        </button>
      </div>

      <button
        class="btn btn-sm btn-link text-muted mt-2 d-block mx-auto text-decoration-none"
        style="font-size: 14px"
        @click="activeSeat = null"
      >
        Vazgeç
      </button>
    </div>

    <!-- Seçilen Koltuklar Detay Listesi ve Onay Butonu -->
    <div
      class="text-center mt-4 border-top pt-3 animate__animated animate__fadeIn"
      v-if="selectedSeatsWithGender.length > 0"
    >
      <p class="text-muted mb-2 fw-bold" style="font-size: 14px">
        <i class="bi bi-cart-check-fill me-1"></i> Onaylanacak Koltuklar:
      </p>

      <div
        class="d-flex justify-content-center gap-2 mb-3"
        style="flex-wrap: wrap"
      >
        <!-- Küçük döngü sayesinde her koltuğun yanına kendi seçilen cinsiyet rengini ve emojisini basıyoruz -->
        <span
          v-for="item in selectedSeatsWithGender"
          :key="item.seatNumber"
          class="badge d-flex align-items-center gap-1 px-3 py-2 fs-6 shadow-sm"
          :class="
            item.gender === 'Erkek'
              ? 'bg-primary text-white'
              : 'bg-danger text-white'
          "
        >
          <span>{{ item.gender === "Erkek" ? "👨" : "👩" }}</span>
          Koltuk #{{ item.seatNumber }} ({{ item.gender }})
        </span>
      </div>

      <!-- Büyük Toplu Onay Butonu -->
      <button
        class="btn btn-success fw-bold px-5 py-2 shadow-sm w-100"
        @click="buyAllTickets"
      >
        Koltukları Onayla ve Devam Et <i class="bi bi-arrow-right-short"></i>
      </button>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from "vue";
import axios from "axios";

//Dışarıdan gelen veriler
const props = defineProps({
  seatCount: {
    type: Number,
    default: 40, // Eğer dışarıdan bir şey gönderilmezse 40'lık düzen çalışır
  },
  busType: {
    type: String,
    default: "2+2", // Eğer dışarıdan bir şey gönderilmezse 2+2'lik düzen çalışır
  },
  occupiedSeats: {
    type: Array,
    default: () => [], // Eğer dışarıdan bir şey gönderilmezse boş bir dizi döner
  },
  tripId: {
    type: String,
    required: true, // tripId prop'u zorunlu hale getirildi
  },
});

const selectedSeats = ref([]); //Seçilen koltuk numaralarını hafızada tutar
const activeSeat = ref(null); //Cinsiyet seçimi yapılmakta olan anlık aktif koltuğu hafızada tutar
const selectedSeatsWithGender = ref([]); //Seçilen koltukları ve cinsiyetlerini tutacak liste
const emit = defineEmits(["notify"]); //Üst bileşene bildirim sinyali göndermek için

//Güvenli BusType: Dışarıdan gelen busType prop'unun boşkularını(trim) ve içindeki boşlukları(replace) kaldırır
const safeBusType = computed(() => {
  if (!props.busType) return "2+2";

  // Metnin başındaki/sonundaki boşlukları siler ve içindeki " 2 + 1 " gibi boşlukları "2+1" yapar
  const cleanType = props.busType.trim().replace(/\s+/g, "");

  return cleanType === "2+1" ? "2+1" : "2+2";
});

//Koltuk sayısına göre kaç satır çizileceğini hesaplar
const totalRows = computed(() => {
  const seatsPerRow = safeBusType.value === "2+1" ? 3 : 4;
  return Math.ceil(props.seatCount / seatsPerRow);
});

//Satır ve sütun indeksine göre koltuk numarasını hesaplar
const getSeatNumber = (row, colIndex) => {
  if (safeBusType.value === "2+2") {
    return (row - 1) * 4 + colIndex; //2+2 düzeni için koltuk numarasını hesaplar
  } else if (safeBusType.value === "2+1") {
    return (row - 1) * 3 + colIndex; //2+1 düzeni için koltuk numarasını hesaplar
  }
};

//Koltuk seçimi durumuna göre buton renklerini döndürür
const getSeatButtonClass = (seatNumber) => {
  //Eğer koltuk seçiliyse sarı renkte gösterir
  if (selectedSeats.value.includes(seatNumber)) {
    return "btn-warning text-dark shadow";
  }

  //Eğer koltuk doluysa mavi veya kırmızı renkte gösterir
  const soldSeat = props.occupiedSeats?.find(
    (s) => s.seatNumber === seatNumber,
  );
  if (soldSeat) {
    return soldSeat.gender === "Erkek"
      ? "btn-primary text-white"
      : "btn-danger text-white";
  }

  //Eğer koltuk boşsa gri renkte gösterir
  return "btn-outline-secondary";
};

//Koltuğa tıklandığında sadece cinsiyet panelini açar
const handleSeatClick = (seatNumber) => {
  const existingIndex = selectedSeatsWithGender.value.findIndex(
    (s) => s.seatNumber === seatNumber,
  );

  //Eğer koltuk zaten seçilenler listesindeyse, listeden kaldırırız (Seçim iptali)
  if (existingIndex !== -1) {
    //İlk parametre olan existingIndex silinecek elemanın dizideki sırasını, ikinci parametre olan 1 ise o sıradan itibaren kaç adet eleman silineceğini belirtir
    selectedSeatsWithGender.value.splice(existingIndex, 1);

    //Seçilen koltuklar listesinde de kaldırırız
    selectedSeats.value = selectedSeats.value.filter((s) => s !== seatNumber);

    //Eğer seçimi iptal edilen koltuk, tam da o esnada ekranda cinsiyet seçimi yaptığımız (paneli açık olan) aktif koltuk ise; panelin ekrandan kaybolması için activeSeat değerini null yapıyoruz
    if (activeSeat.value === seatNumber) activeSeat.value = null;
  } else {
    //Koltuk daha önce sepete eklenmemiş olduğunda çalışır
    activeSeat.value = seatNumber;
  }
};

//Cinsiyet butonuna basıldığında sadece yerel listeye ekler (Backend'e gitmez!)
const selectGenderAndSave = (gender) => {
  if (!activeSeat.value) return;

  //Listeye ekle veya güncelle
  selectedSeatsWithGender.value.push({
    seatNumber: activeSeat.value,
    gender: gender,
  });

  //Şemada sarı boyanması için selectedSeats listesine de ekliyoruz
  selectedSeats.value.push(activeSeat.value);

  //Paneli kapat
  activeSeat.value = null;
};

//Yeşil butona basıldığında toplu bilet isteği atan fonksiyon
const buyAllTickets = async () => {
  if (selectedSeatsWithGender.value.length === 0) return;

  //LocalStroage'den JWT alıyoruz
  const token = localStorage.getItem("userToken");

  if (!token) {
    emit(
      "notify",
      "Oturum süreniz dolmuş, lütfen tekrar giriş yapınız!",
      "error",
    );
    return;
  }

  try {
    // Backend'e tek bir istekte tüm seçilen koltuk listesini ve JWT tokenini fırlatıyoruz!
    const response = await axios.post(
      "https://localhost:7118/api/trip/buy-tickets-bulk",
      {
        tripId: props.tripId,
        tickets: selectedSeatsWithGender.value,
      },
      {
        //Headers kısmına JWT tokenini ekliyoruz
        headers: {
          Authorization: `Bearer ${token}`,
        },
      },
    );

    const { message, newSeats } = response.data;
    emit("notify", message || "Biletleriniz başarıyla alındı! 🚌🎉", "success");

    //Canlı güncelleme: Satın alınan koltukları anlık olarak occupiedSeats listesine ekliyoruz ki kullanıcı tekrar aynı koltuğu seçemesin
    if (newSeats && newSeats.length > 0) {
      newSeats.forEach((seat) => {
        props.occupiedSeats.push({
          seatNumber: seat.seatNumber,
          gender: seat.gender,
        });
      });
    }

    //İşlem başarılıysa temizlik
    selectedSeatsWithGender.value = [];
    selectedSeats.value = [];
    activeSeat.value = null;

    // Backend Middleware'inden gelen doğrulama/hata mesajlarını yakalar ve kullanıcıya gösterir
  } catch (error) {
    if (error.response && error.response.data) {
      //Eğer hata bizim ExceptionMiddleware'den ErrorResponse modeli olarak geliyorsa içindeki Message alanını oku
      const errorMsg =
        error.response.data.Message ||
        error.response.data.message ||
        error.response.data;
      emit("notify", errorMsg, "error");
    } else {
      emit("notify", "Toplu bilet alma işleminde bir hata oluştu!", "error");
    }
  }
};

//Başka sefere geçildiğinde sepeti ve seçimleri sıfırlayan fonksiyon
const clearSelection = () => {
  selectedSeatsWithGender.value = [];
  selectedSeats.value = [];
  activeSeat.value = null;
};

//defineExpose ile içindeki fonksiyonları dışarıya açıyoruz ki parent component (App.vue) içinden çağırabilelim
defineExpose({
  clearSelection,
});
</script>

<style>
.seat-btn {
  height: 32px;
  font-size: 12px;
  padding: 0;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s ease;
  white-space: nowrap;
}
.seat-btn:hover {
  transform: scale(1.1);
}
</style>
