import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:3000/api',
  withCredentials: true // Habilita el envío automático de la cookie HttpOnly con el Refresh Token
});

// Interceptor de Solicitudes: Adjunta automáticamente el token en las peticiones
api.interceptors.request.use((config) => {
  const accessToken = localStorage.getItem('accessToken');
  if (accessToken) {
    config.headers.Authorization = `Bearer ${accessToken}`;
  }
  return config;
}, (error) => {
  return Promise.reject(error);
});

// Interceptor de Respuestas: Detecta tokens expirados y los renueva de forma transparente
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    
    // Si la API devuelve 401 (no autorizado) y no hemos reintentado la petición todavía
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;
      try {
        // Solicitamos la renovación del Access Token de forma silenciosa
        const res = await axios.post('http://localhost:3000/api/auth/refresh', {}, { withCredentials: true });
        const { accessToken } = res.data;
        
        localStorage.setItem('accessToken', accessToken);
        
        // Reintentamos la petición original con el nuevo token de acceso
        originalRequest.headers.Authorization = `Bearer ${accessToken}`;
        return api(originalRequest);
      } catch (refreshError) {
        // Si el Refresh Token también expiró o es inválido, forzamos cierre de sesión
        localStorage.removeItem('accessToken');
        window.location.href = '/login';
        return Promise.reject(refreshError);
      }
    }
    return Promise.reject(error);
  }
);

export default api;