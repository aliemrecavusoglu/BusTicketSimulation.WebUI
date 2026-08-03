import axios from "axios";

const API_BASE_URL = "https://localhost:7118/api/ticket";

//Ortak Token alma ve Bearer ekleme yardımcı fonksiyonu
const getAuthHeader = () => {
  const token =
    localStorage.getItem("userToken") ||
    localStorage.getItem("token") ||
    localStorage.getItem("jwt");

  if (!token) return null;

  return token.startsWith("Bearer ") ? token : `Bearer ${token}`;
};

export const ticketService = {
  //Kullanıcının biletlerini getiren servis metodu
  getMyTickets() {
    const authHeader = getAuthHeader();
    return axios.get(`${API_BASE_URL}/my-tickets`, {
      headers: {
        Authorization: authHeader,
      },
    });
  },

  //Bilet iptal eden servis metodu
  cancelTicket(ticketId) {
    const authHeader = getAuthHeader();
    return axios.delete(`${API_BASE_URL}/${ticketId}`, {
      headers: {
        Authorization: authHeader,
      },
    });
  },
};