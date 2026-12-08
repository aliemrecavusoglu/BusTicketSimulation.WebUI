import { createRouter, createWebHistory } from 'vue-router'
import LoginView from '../views/LoginView.vue'
import RegisterView from '../views/RegisterView.vue';
import TripsView from '../views/TripsView.vue';
import ProfileView from '../views/ProfileView.vue';
import AdminView from '../views/AdminView.vue';
import { useUserStore } from '../stores/userStore';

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
  },
  {
    path: '/admin',
    name: 'Admin',
    component: AdminView,
    meta: { requiresAuth: true, requiresAdmin: true } //Korumalı sayfa ve sadece admin kullanıcılar için
  },
];

const router = createRouter({
  history: createWebHistory(),
  routes
});

//Yönlendirme Koruması (Navigation Guard)
router.beforeEach(async (to, from, next) => {
  const token = localStorage.getItem('userToken');
  const userStore = useUserStore();

  //1. Durum: Giriş yapılmamışsa ve korumalı sayfaya gidiliyorsa -> /login
  if (to.meta.requiresAuth && !token) {
    return next('/login');
  }

  //2. Durum: Giriş yapılmışsa ve login/register sayfasına gidiliyorsa -> Ana sayfa
  if ((to.path === '/login' || to.path === '/register') && token) {
    return next('/');
  }

  //3. Durum: Admin yetkisi gerektiren sayfaya gidiliyorsa rol bilgisini doğrula
  if (to.meta.requiresAdmin) {
    //Sayfa yenilendiyse ve kullanıcı profili henüz çekilmediyse önce profili getir
    if (token && !userStore.user) {
      try {
        await userStore.fetchUserProfile();
      } catch {
        return next('/login');
      }
    }

    //Kullanıcı admin değilse ana sayfaya yönlendir
    if (!userStore.isAdmin) {
      return next('/');
    }
  }

  //4. Durum: Diğer tüm durumlarda geçişe izin ver
  next();
});

export default router;