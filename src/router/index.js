import { createRouter, createWebHistory } from 'vue-router'
import LoginView from '../views/LoginView.vue'
import RegisterView from '../views/RegisterView.vue';
import TripsView from '../views/TripsView.vue';
import ProfileView from '../views/ProfileView.vue';

const routes = [
  {
    path: '/',
    name: 'Trips',
    component: TripsView,
    meta: { requiresAuth: true } //Korumalı sayfa (Kullanıcının giriş yapmasını zorunlu kılar)
  },
  {
    path: '/login',
    name: 'Login',
    component: LoginView,
    meta: { requiresGuest: true } //Sadece giriş yapmamış kullanıcılara gösterilir
  },
  {
    path: '/register',
    name: 'Register',
    component: RegisterView,
    meta: { requiresGuest: true }
  },
  {
    path: '/my-tickets',
    name: 'MyTickets',
    component: () => import('../views/MyTicketsView.vue'),
    meta: { requiresAuth: true } //Korumalı sayfa
  },
  {
    path: '/profile',
    name: 'Profile',
    component: ProfileView,
    meta: { requiresAuth: true } //Korumalı sayfa
  }
];

const router = createRouter({
  history: createWebHistory(),
  routes
});

//Yönlendirme Koruması (Navigation Guard)
router.beforeEach((to, from, next) => {
  const token = localStorage.getItem('userToken');

  //1. Durum: Giriş yapılmamışsa ve korumalı sayfaya gidiliyorsa -> /login
  if (to.meta.requiresAuth && !token) {
    return next('/login');
  }

  //2. Durum: Giriş yapılmışsa ve login/register sayfasına gidiliyorsa -> Ana sayfa
  if ((to.path === '/login' || to.path === '/register') && token) {
    return next('/');
  }

  //3. Durum: Diğer tüm durumlarda geçişe izin ver
  next();
});

export default router;