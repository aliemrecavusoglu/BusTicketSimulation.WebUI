import { createApp } from 'vue'
import { createPinia } from 'pinia'

//CSS ve JS dosyalarını import ediyoruz
import 'bootstrap/dist/css/bootstrap.min.css'
import 'bootstrap-icons/font/bootstrap-icons.css'
import 'bootstrap/dist/js/bootstrap.bundle.min.js'
import Toast from 'vue-toastification'
import 'vue-toastification/dist/index.css'

import App from './App.vue'
import router from './router'

const app = createApp(App)

//Eklentiler (Plugins)
app.use(createPinia())  //Pinia merkezi durum yöneticisini aktif et
app.use(router)   //Vue Router'ı aktif et
app.use(Toast, {  //Toast bildirim eklentisini aktif et
  position: "top-right",
  timeout: 3000,
  closeOnClick: true,
  pauseOnHover: true
})

app.mount('#app')