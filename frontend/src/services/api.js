import axios from "axios";

const api = axios.create({
  baseURL: "http://localhost:8000/api",  // URL du backend Laravel
  headers: {
    "Content-Type": "application/json",
    "Accept": "application/json",
  },
});

// Ajouter le token automatiquement à chaque requête
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  // Pour les FormData, ne pas définir Content-Type (laisser axios le gérer)
  if (config.data instanceof FormData) {
    delete config.headers['Content-Type'];
  }

  return config;
});

export default api;
