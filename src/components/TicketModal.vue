<template>
  <!-- Dijital Bilet -->
  <div
    v-if="show"
    class="modal fade show d-block"
    tabindex="-1"
    style="background-color: rgba(0, 0, 0, 0.6)"
  >
    <div class="modal-dialog modal-dialog-centered">
      <div class="modal-content border-0 shadow-lg rounded-4 overflow-hidden">
        <div class="modal-header bg-success text-white py-3">
          <h5 class="modal-title fw-bold">
            <i class="bi bi-check-circle-fill me-2"></i>Biletiniz Hazır!
          </h5>
          <button
            type="button"
            class="btn-close btn-close-white"
            @click="emit('close')"
          ></button>
        </div>

        <!-- Bilet Çıktı Alanı -->
        <div id="printableTicket" class="modal-body p-4 bg-white">
          <div class="text-center border-bottom pb-3 mb-3">
            <span class="badge bg-primary fs-6 px-3 py-2 mb-2"
              >BiletOtomasyon</span
            >
            <h4 class="fw-bold text-dark mb-1">Elektronik Yolcu Bileti</h4>
            <small class="text-muted">
              PNR: <strong class="text-danger fs-6">{{ pnr }}</strong>
            </small>
          </div>

          <div class="row g-3 mb-3 fs-6">
            <div class="col-6">
              <span class="text-muted d-block small">Koltuk No:</span>
              <strong class="text-primary fs-5">{{
                summary.seats.join(", ")
              }}</strong>
            </div>
            <div class="col-6 text-end">
              <span class="text-muted d-block small">İşlem Tarihi:</span>
              <strong>{{ summary.date }}</strong>
            </div>
          </div>

          <!-- QR Kod Görseli Simülasyonu -->
          <div class="text-center my-4 p-3 bg-light rounded-3 border">
            <img
              :src="`https://api.qrserver.com/v1/create-qr-code/?size=130x130&data=PNR-${pnr}`"
              alt="Bilet QR Kod"
              class="img-fluid rounded shadow-sm mb-2"
            />
            <small class="d-block text-muted" style="font-size: 11px">
              Otobüse binerken şoföre bu QR kodu okutabilirsiniz.
            </small>
          </div>
        </div>

        <div class="modal-footer bg-light">
          <button
            class="btn btn-outline-secondary fw-bold"
            @click="emit('close')"
          >
            Kapat
          </button>
          <button class="btn btn-primary fw-bold" @click="printTicket">
            <i class="bi bi-printer-fill me-1"></i> Yazdır / PDF
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { printService } from "../services/PrintService";

const props = defineProps({
  show: { type: Boolean, default: false },
  pnr: { type: String, default: "" },
  summary: { type: Object, default: () => ({ seats: [], date: "" }) },
});

const emit = defineEmits(["close"]);

//Yazdırma İşlevi
const printTicket = () => {
  const printContent = document.getElementById("printableTicket")?.innerHTML;
  if (printContent) {
    printService.printTicket(printContent, props.pnr);
  }
};
</script>
