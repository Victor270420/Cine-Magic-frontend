// authService.js
// Serviço para gerenciar autenticação (login, registro, logout, recuperação de senha)
import api from './api';

export const authService = {
  /**
   * Registra um novo usuário
   * @param {object} userData - Dados do usuário { nome, email, senha }
   * @returns {Promise} Resposta do registro
   */
  async register(userData) {
    try {
      const response = await api.post('/auth/register', userData);
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  /**
   * Faz login do usuário
   * @param {object} credentials - Credenciais { email, senha }
   * @returns {Promise} Resposta com token e dados do usuário
   */
  async login(credentials) {
    try {
      const response = await api.post('/auth/login', credentials);
      const { token, usuario } = response.data;
      
      // Salvar token e dados do usuário no localStorage
      localStorage.setItem('token', token);
      localStorage.setItem('user', JSON.stringify(usuario));
      
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  /**
   * Solicita recuperação de senha
   * @param {string} email - Email do usuário
   * @returns {Promise} Resposta da solicitação
   */
  async forgotPassword(email) {
    try {
      const response = await api.post('/auth/forgot-password', { email });
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  /**
   * Reseta a senha usando token
   * @param {object} data - Dados { token, senha }
   * @returns {Promise} Resposta do reset
   */
  async resetPassword(data) {
    try {
      const response = await api.post('/auth/reset-password', data);
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  /**
   * Faz logout do usuário
   */
  logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  },

  /**
   * Verifica se usuário está autenticado
   * @returns {boolean} True se autenticado
   */
  isAuthenticated() {
    return !!localStorage.getItem('token');
  },

  /**
   * Obter dados do usuário atual
   * @returns {object|null} Dados do usuário ou null
   */
  getCurrentUser() {
    const user = localStorage.getItem('user');
    return user ? JSON.parse(user) : null;
  },

  /**
   * Verifica se usuário é admin
   * @returns {boolean} True se for admin
   */
  isAdmin() {
    const user = this.getCurrentUser();
    return user?.tipo === 'admin';
  },

  /**
   * Obter token de autenticação
   * @returns {string|null} Token ou null
   */
  getToken() {
    return localStorage.getItem('token');
  }
};
