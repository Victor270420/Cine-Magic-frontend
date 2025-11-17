// userService.js
// Serviço para gerenciar operações relacionadas a usuários
import api from './api';

export const userService = {
  /**
   * Lista todos os usuários (apenas admin)
   * @returns {Promise} Lista de usuários
   */
  async listUsers() {
    try {
      const response = await api.get('/users');
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  /**
   * Busca o perfil do usuário logado
   * @returns {Promise} Dados do usuário
   */
  async getProfile() {
    try {
      const response = await api.get('/users/profile');
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  /**
   * Cria um novo usuário (apenas admin)
   * @param {object} userData - Dados do usuário
   * @returns {Promise} Resposta da criação
   */
  async createUser(userData) {
    try {
      const response = await api.post('/users', userData);
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  /**
   * Atualiza um usuário
   * @param {number} id - ID do usuário
   * @param {object} userData - Dados atualizados do usuário
   * @returns {Promise} Resposta da atualização
   */
  async updateUser(id, userData) {
    try {
      const response = await api.put(`/users/${id}`, userData);
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  /**
   * Remove um usuário (apenas admin)
   * @param {number} id - ID do usuário
   * @returns {Promise} Resposta da remoção
   */
  async deleteUser(id) {
    try {
      const response = await api.delete(`/users/${id}`);
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  }
};
