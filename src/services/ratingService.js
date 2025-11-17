// ratingService.js
// Serviço para gerenciar operações relacionadas a avaliações (notas)
import api from './api';

export const ratingService = {
  /**
   * Lista avaliações de um filme ou série
   * @param {string} tipo - Tipo: 'filme' ou 'serie'
   * @param {number} idReferencia - ID do filme ou série
   * @returns {Promise} Lista de avaliações
   */
  async listRatings(tipo, idReferencia) {
    try {
      const response = await api.get('/ratings', {
        params: { tipo, id_referencia: idReferencia }
      });
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  /**
   * Cria ou atualiza uma avaliação
   * @param {object} ratingData - Dados da avaliação { tipo, id_referencia, nota }
   * @returns {Promise} Resposta da criação/atualização
   */
  async createOrUpdateRating(ratingData) {
    try {
      const response = await api.post('/ratings', ratingData);
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  /**
   * Remove uma avaliação
   * @param {number} id - ID da avaliação
   * @returns {Promise} Resposta da remoção
   */
  async deleteRating(id) {
    try {
      const response = await api.delete(`/ratings/${id}`);
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  }
};

