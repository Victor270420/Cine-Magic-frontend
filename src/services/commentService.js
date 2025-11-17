// commentService.js
// Serviço para gerenciar operações relacionadas a comentários
import api from './api';

export const commentService = {
  /**
   * Lista comentários de um filme ou série
   * @param {string} tipo - Tipo: 'filme' ou 'serie'
   * @param {number} idReferencia - ID do filme ou série
   * @returns {Promise} Lista de comentários
   */
  async listComments(tipo, idReferencia) {
    try {
      const response = await api.get('/comments', {
        params: { tipo, id_referencia: idReferencia }
      });
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  /**
   * Cria um novo comentário
   * @param {object} commentData - Dados do comentário { tipo, id_referencia, comentario }
   * @returns {Promise} Resposta da criação
   */
  async createComment(commentData) {
    try {
      const response = await api.post('/comments', commentData);
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  /**
   * Atualiza um comentário existente
   * @param {number} id - ID do comentário
   * @param {object} commentData - Dados atualizados do comentário
   * @returns {Promise} Resposta da atualização
   */
  async updateComment(id, commentData) {
    try {
      const response = await api.put(`/comments/${id}`, commentData);
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  /**
   * Remove um comentário
   * @param {number} id - ID do comentário
   * @returns {Promise} Resposta da remoção
   */
  async deleteComment(id) {
    try {
      const response = await api.delete(`/comments/${id}`);
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  }
};

