// seriesService.js
// Serviço para gerenciar operações relacionadas a séries
import api from './api';

export const seriesService = {
  /**
   * Lista todas as séries com filtros
   * @param {object} filters - Filtros (categoria, streaming, search)
   * @returns {Promise} Lista de séries
   */
  async listSeries(filters = {}) {
    try {
      const response = await api.get('/series', { params: filters });
      return response.data.items || response.data || [];
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  /**
   * Busca uma série específica por ID
   * @param {number} id - ID da série
   * @returns {Promise} Dados da série
   */
  async getSeries(id) {
    try {
      const response = await api.get(`/series/${id}`);
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  /**
   * Cria uma nova série (apenas admin)
   * @param {object} seriesData - Dados da série
   * @returns {Promise} Resposta da criação
   */
  async createSeries(seriesData) {
    try {
      const response = await api.post('/series', seriesData);
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  /**
   * Atualiza uma série existente (apenas admin)
   * @param {number} id - ID da série
   * @param {object} seriesData - Dados atualizados da série
   * @returns {Promise} Resposta da atualização
   */
  async updateSeries(id, seriesData) {
    try {
      const response = await api.put(`/series/${id}`, seriesData);
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  /**
   * Remove uma série (apenas admin)
   * @param {number} id - ID da série
   * @returns {Promise} Resposta da remoção
   */
  async deleteSeries(id) {
    try {
      const response = await api.delete(`/series/${id}`);
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  }
};

