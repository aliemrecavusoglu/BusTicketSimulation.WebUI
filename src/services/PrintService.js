export const printService = {
  //Yazdırma İşlevi
  printTicket(printContent, pnr) {
    //Sadece bilet için temiz bir pencere açıyoruz
    const printWindow = window.open("", "_blank", "width=600,height=700");

    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>Bilet Çıktısı - ${pnr}</title>
          <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/css/bootstrap.min.css">
          <style>
            body {
              font-family: Arial, sans-serif;
              padding: 30px;
              background-color: #fff;
            }
            .ticket-box {
              border: 2px dashed #333;
              padding: 25px;
              border-radius: 12px;
              max-width: 450px;
              margin: 0 auto;
            }
          </style>
        </head>
        <body>
          <div class="ticket-box">
            ${printContent}
          </div>
          <script>
            window.onload = function() {
              window.print();
              window.close();
            };
          <\/script>
        </body>
      </html>
    `);

    printWindow.document.close();
  }
};