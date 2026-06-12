import axios from 'axios';

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8000/api',
});

// Este interceptor intercepta cada petición y agrega el header de Auth
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Token ${token}`;
    console.log("Interceptor: Token inyectado en la cabecera:", token);
  } else {
    console.warn("Interceptor: No se encontró token en localStorage");
  }
  return config;
}, (error) => {
  return Promise.reject(error);
});

export default api;