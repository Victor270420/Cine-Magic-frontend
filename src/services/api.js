// api.js
// Configuração da instância Axios para comunicação com a API
import axios from 'axios';

// URL base da API (obtida do ambiente ou padrão)
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

// Cria instância do Axios com configurações padrão
const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Interceptor de requisições: adiciona token de autenticação automaticamente
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      // Remove espaços em branco do token (caso tenha sido armazenado incorretamente)
      const cleanToken = token.trim();
      config.headers.Authorization = `Bearer ${cleanToken}`;
      console.log('🔑 Token enviado:', cleanToken.substring(0, 20) + '...');
    } else {
      console.log('⚠️ Nenhum token encontrado no localStorage');
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Interceptor de respostas: trata erros de autenticação
api.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    // Log de erros para debug
    if (error.response) {
      console.error('❌ Erro na requisição:', {
        status: error.response.status,
        data: error.response.data,
        url: error.config?.url
      });
    }
    
    // Se receber 401 (não autorizado) ou 422 (token inválido), remove credenciais e redireciona para login
    if (error.response?.status === 401 || error.response?.status === 422) {
      console.log('🔓 Removendo token devido a erro de autenticação');
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      // Só redireciona se não estiver já na página de login
      if (window.location.pathname !== '/login') {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

export default api;
