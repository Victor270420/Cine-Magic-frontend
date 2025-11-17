import { useState, useEffect } from 'react';
import { Trash2, Edit2, Plus, Save, X, Play } from 'lucide-react';
import { movieService } from '../../services/movieService';

const AdminFilmes = () => {
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    nome: '',
    descricao: '',
    categoria: '',
    bilheteria: '',
    url_trailer: '',
    url_poster: '',
    url_recomendacao: ''
  });

  useEffect(() => {
    loadMovies();
  }, []);

  const loadMovies = async () => {
    try {
      setLoading(true);
      const data = await movieService.listMovies(1, 100);
      setMovies(data.items || []);
    } catch {
      console.error('Erro ao carregar filmes');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Tem certeza que deseja excluir este filme?')) return;
    try {
      await movieService.deleteMovie(id);
      loadMovies();
    } catch {
      alert('Erro ao deletar filme');
    }
  };

  const handleEdit = (movie) => {
    setEditingId(movie.id);
    setFormData({
      nome: movie.nome || '',
      descricao: movie.descricao || '',
      categoria: movie.categoria || '',
      bilheteria: movie.bilheteria || '',
      url_trailer: movie.url_trailer || '',
      url_poster: movie.url_poster || '',
      url_recomendacao: movie.url_recomendacao || ''
    });
  };

  const handleSave = async (id) => {
    try {
      await movieService.updateMovie(id, formData);
      setEditingId(null);
      loadMovies();
    } catch {
      alert('Erro ao atualizar filme');
    }
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      await movieService.createMovie(formData);
      setShowForm(false);
      setFormData({
        nome: '',
        descricao: '',
        categoria: '',
        bilheteria: '',
        url_trailer: '',
        url_poster: '',
        url_recomendacao: ''
      });
      loadMovies();
    } catch {
      alert('Erro ao criar filme');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 pt-24 pb-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-4xl font-bold text-gray-900">Gerenciar Filmes</h1>
          <button
            onClick={() => setShowForm(!showForm)}
            className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 flex items-center gap-2"
          >
            <Plus className="h-5 w-5" /> Novo Filme
          </button>
        </div>

        {showForm && (
          <div className="bg-white rounded-xl shadow-lg p-6 mb-8">
            <h2 className="text-2xl font-bold mb-4">Criar Novo Filme</h2>
            <form onSubmit={handleCreate} className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-2">Nome *</label>
                <input
                  type="text"
                  required
                  value={formData.nome}
                  onChange={(e) => setFormData({ ...formData, nome: e.target.value })}
                  className="w-full px-4 py-2 border rounded-lg"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Categoria *</label>
                <input
                  type="text"
                  required
                  value={formData.categoria}
                  onChange={(e) => setFormData({ ...formData, categoria: e.target.value })}
                  className="w-full px-4 py-2 border rounded-lg"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Bilheteria</label>
                <input
                  type="number"
                  value={formData.bilheteria}
                  onChange={(e) => setFormData({ ...formData, bilheteria: e.target.value })}
                  className="w-full px-4 py-2 border rounded-lg"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">URL Poster</label>
                <input
                  type="url"
                  value={formData.url_poster}
                  onChange={(e) => setFormData({ ...formData, url_poster: e.target.value })}
                  className="w-full px-4 py-2 border rounded-lg"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">URL Trailer</label>
                <input
                  type="url"
                  value={formData.url_trailer}
                  onChange={(e) => setFormData({ ...formData, url_trailer: e.target.value })}
                  className="w-full px-4 py-2 border rounded-lg"
                />
              </div>

              <div className="col-span-2">
                <label className="block text-sm font-medium mb-2">Descrição *</label>
                <textarea
                  required
                  value={formData.descricao}
                  onChange={(e) => setFormData({ ...formData, descricao: e.target.value })}
                  className="w-full px-4 py-2 border rounded-lg"
                  rows="3"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">URL Recomendação</label>
                <input
                  type="url"
                  value={formData.url_recomendacao}
                  onChange={(e) => setFormData({ ...formData, url_recomendacao: e.target.value })}
                  className="w-full px-4 py-2 border rounded-lg"
                />
              </div>

              <div className="col-span-2 flex gap-2">
                <button type="submit" className="px-4 py-2 bg-purple-600 text-white rounded-lg">Criar</button>
                <button type="button" onClick={() => setShowForm(false)} className="px-4 py-2 bg-gray-300 rounded-lg">Cancelar</button>
              </div>
            </form>
          </div>
        )}

        <div className="bg-white rounded-xl shadow-lg overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">ID</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Nome</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Categoria</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Bilheteria</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Descrição</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Poster</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Trailer</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Recomendação</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {movies.map((movie) => (
                  <tr key={movie.id} className="align-top">
                    <td className="px-6 py-4 text-sm">{movie.id}</td>

                    <td className="px-6 py-4 text-sm">
                      {editingId === movie.id ? (
                        <input type="text" value={formData.nome} onChange={(e) => setFormData({ ...formData, nome: e.target.value })} className="w-full px-2 py-1 border rounded" />
                      ) : movie.nome}
                    </td>

                    <td className="px-6 py-4 text-sm">
                      {editingId === movie.id ? (
                        <input type="text" value={formData.categoria} onChange={(e) => setFormData({ ...formData, categoria: e.target.value })} className="w-full px-2 py-1 border rounded" />
                      ) : movie.categoria}
                    </td>

                    <td className="px-6 py-4 text-sm">
                      {editingId === movie.id ? (
                        <input type="number" value={formData.bilheteria} onChange={(e) => setFormData({ ...formData, bilheteria: e.target.value })} className="w-full px-2 py-1 border rounded" />
                      ) : movie.bilheteria}
                    </td>

                    <td className="px-6 py-4 text-sm">
                      {editingId === movie.id ? (
                        <textarea value={formData.descricao} onChange={(e) => setFormData({ ...formData, descricao: e.target.value })} rows="2" className="w-full px-2 py-1 border rounded" />
                      ) : movie.descricao}
                    </td>

                    <td className="px-6 py-4 text-sm">
                      {editingId === movie.id ? (
                        <input type="url" value={formData.url_poster} onChange={(e) => setFormData({ ...formData, url_poster: e.target.value })} className="w-full px-2 py-1 border rounded" />
                      ) : movie.url_poster ? (
                        <img src={movie.url_poster} alt={movie.nome} className="w-16 h-24 object-cover rounded" />
                      ) : null}
                    </td>

                    <td className="px-6 py-4 text-sm">
                      {editingId === movie.id ? (
                        <input type="url" value={formData.url_trailer} onChange={(e) => setFormData({ ...formData, url_trailer: e.target.value })} className="w-full px-2 py-1 border rounded" />
                      ) : movie.url_trailer ? (
                        <a href={movie.url_trailer} target="_blank" rel="noopener noreferrer">
                          <Play className="h-6 w-6 text-purple-600" />
                        </a>
                      ) : null}
                    </td>

                    <td className="px-6 py-4 text-sm">
                      {editingId === movie.id ? (
                        <input type="url" value={formData.url_recomendacao} onChange={(e) => setFormData({ ...formData, url_recomendacao: e.target.value })} className="w-full px-2 py-1 border rounded" />
                      ) : movie.url_recomendacao ? (
                        <a href={movie.url_recomendacao} target="_blank" rel="noopener noreferrer">
                          <Play className="h-6 w-6 text-green-600" />
                        </a>
                      ) : null}
                    </td>

                    <td className="px-6 py-4 text-sm">
                      {editingId === movie.id ? (
                        <div className="flex gap-2">
                          <button onClick={() => handleSave(movie.id)} className="text-green-600">
                            <Save className="h-5 w-5" />
                          </button>
                          <button onClick={() => setEditingId(null)} className="text-gray-600">
                            <X className="h-5 w-5" />
                          </button>
                        </div>
                      ) : (
                        <div className="flex gap-2">
                          <button onClick={() => handleEdit(movie)} className="text-blue-600">
                            <Edit2 className="h-5 w-5" />
                          </button>
                          <button onClick={() => handleDelete(movie.id)} className="text-red-600">
                            <Trash2 className="h-5 w-5" />
                          </button>
                        </div>
                      )}
                    </td>

                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminFilmes;
