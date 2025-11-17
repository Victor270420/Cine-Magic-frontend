// movieService.js
// Serviço para gerenciar operações relacionadas a filmes
import api from './api';

export const movieService = {
  /**
   * Lista todos os filmes com paginação e filtros
   * @param {number} page - Número da página
   * @param {number} limit - Limite de itens por página
   * @param {object} filters - Filtros (categoria, search)
   * @returns {Promise} Lista de filmes
   */
  async listMovies(page = 1, limit = 50, filters = {}) {
    try {
      const params = { page, limit, ...filters };
      const response = await api.get('/movies', { params });
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  /**
   * Busca um filme específico por ID
   * @param {number} id - ID do filme
   * @returns {Promise} Dados do filme
   */
  async getMovie(id) {
    try {
      const response = await api.get(`/movies/${id}`);
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  /**
   * Cria um novo filme (apenas admin)
   * @param {object} movieData - Dados do filme
   * @returns {Promise} Resposta da criação
   */
  async createMovie(movieData) {
    try {
      const response = await api.post('/movies', movieData);
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  /**
   * Atualiza um filme existente (apenas admin)
   * @param {number} id - ID do filme
   * @param {object} movieData - Dados atualizados do filme
   * @returns {Promise} Resposta da atualização
   */
  async updateMovie(id, movieData) {
    try {
      const response = await api.put(`/movies/${id}`, movieData);
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  /**
   * Remove um filme (apenas admin)
   * @param {number} id - ID do filme
   * @returns {Promise} Resposta da remoção
   */
  async deleteMovie(id) {
    try {
      const response = await api.delete(`/movies/${id}`);
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  }
};

