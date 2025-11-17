import { useState, useEffect } from 'react';
import { Trash2, Edit2, Plus, Save, X, Play } from 'lucide-react';
import { seriesService } from '../../services/seriesService';

const AdminSeries = () => {
  const [series, setSeries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    nome: '',
    descricao: '',
    categoria: '',
    streaming: '',
    url_trailer: '',
    url_poster: '',
    url_recomendacao: ''
  });

  useEffect(() => {
    loadSeries();
  }, []);

  const loadSeries = async () => {
    try {
      setLoading(true);
      const data = await seriesService.listSeries();
      setSeries(data || []);
    } catch {
      console.error('Erro ao carregar séries');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Tem certeza que deseja excluir esta série?')) return;
    try {
      await seriesService.deleteSeries(id);
      loadSeries();
    } catch {
      alert('Erro ao deletar série');
    }
  };

  const handleEdit = (serie) => {
    setEditingId(serie.id);
    setFormData({
      nome: serie.nome || '',
      descricao: serie.descricao || '',
      categoria: serie.categoria || '',
      streaming: serie.streaming || '',
      url_trailer: serie.url_trailer || '',
      url_poster: serie.url_poster || '',
      url_recomendacao: serie.url_recomendacao || ''
    });
  };

  const handleSave = async (id) => {
    try {
      await seriesService.updateSeries(id, formData);
      setEditingId(null);
      loadSeries();
    } catch {
      alert('Erro ao atualizar série');
    }
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      await seriesService.createSeries(formData);
      setShowForm(false);
      setFormData({
        nome: '',
        descricao: '',
        categoria: '',
        streaming: '',
        url_trailer: '',
        url_poster: '',
        url_recomendacao: ''
      });
      loadSeries();
    } catch {
      alert('Erro ao criar série');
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
        {/* Cabeçalho */}
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-4xl font-bold text-gray-900">Gerenciar Séries</h1>
          <button
            onClick={() => setShowForm(!showForm)}
            className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 flex items-center gap-2"
          >
            <Plus className="h-5 w-5" /> Nova Série
          </button>
        </div>

        {/* Formulário de criação */}
        {showForm && (
          <div className="bg-white rounded-xl shadow-lg p-6 mb-8">
            <h2 className="text-2xl font-bold mb-4">Criar Nova Série</h2>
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
                <label className="block text-sm font-medium mb-2">Streaming *</label>
                <input
                  type="text"
                  required
                  value={formData.streaming}
                  onChange={(e) => setFormData({ ...formData, streaming: e.target.value })}
                  className="w-full px-4 py-2 border rounded-lg"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Categoria</label>
                <input
                  type="text"
                  value={formData.categoria}
                  onChange={(e) => setFormData({ ...formData, categoria: e.target.value })}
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

        {/* Tabela completa com Poster, Trailer e Recomendação */}
        <div className="bg-white rounded-xl shadow-lg overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">ID</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Nome</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Streaming</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Categoria</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Descrição</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Poster</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Trailer</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Recomendação</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {series.map((serie) => (
                  <tr key={serie.id} className="align-top">
                    <td className="px-6 py-4 text-sm">{serie.id}</td>

                    <td className="px-6 py-4 text-sm">
                      {editingId === serie.id ? (
                        <input
                          type="text"
                          value={formData.nome}
                          onChange={(e) => setFormData({ ...formData, nome: e.target.value })}
                          className="w-full px-2 py-1 border rounded"
                        />
                      ) : serie.nome}
                    </td>

                    <td className="px-6 py-4 text-sm">
                      {editingId === serie.id ? (
                        <input
                          type="text"
                          value={formData.streaming}
                          onChange={(e) => setFormData({ ...formData, streaming: e.target.value })}
                          className="w-full px-2 py-1 border rounded"
                        />
                      ) : serie.streaming}
                    </td>

                    <td className="px-6 py-4 text-sm">
                      {editingId === serie.id ? (
                        <input
                          type="text"
                          value={formData.categoria}
                          onChange={(e) => setFormData({ ...formData, categoria: e.target.value })}
                          className="w-full px-2 py-1 border rounded"
                        />
                      ) : serie.categoria}
                    </td>

                    <td className="px-6 py-4 text-sm">
                      {editingId === serie.id ? (
                        <textarea
                          value={formData.descricao}
                          onChange={(e) => setFormData({ ...formData, descricao: e.target.value })}
                          rows="2"
                          className="w-full px-2 py-1 border rounded"
                        />
                      ) : serie.descricao}
                    </td>

                    {/* Poster */}
                    <td className="px-6 py-4 text-sm">
                      {editingId === serie.id ? (
                        <input
                          type="url"
                          value={formData.url_poster}
                          placeholder="Poster URL"
                          onChange={(e) => setFormData({ ...formData, url_poster: e.target.value })}
                          className="w-full px-2 py-1 border rounded"
                        />
                      ) : serie.url_poster ? (
                        <img src={serie.url_poster} alt={serie.nome} className="w-16 h-24 object-cover rounded" />
                      ) : null}
                    </td>

                    {/* Trailer */}
                    <td className="px-6 py-4 text-sm">
                      {editingId === serie.id ? (
                        <input
                          type="url"
                          value={formData.url_trailer}
                          placeholder="Trailer URL"
                          onChange={(e) => setFormData({ ...formData, url_trailer: e.target.value })}
                          className="w-full px-2 py-1 border rounded"
                        />
                      ) : serie.url_trailer ? (
                        <a href={serie.url_trailer} target="_blank" rel="noopener noreferrer">
                          <Play className="h-6 w-6 text-purple-600" />
                        </a>
                      ) : null}
                    </td>

                    {/* Recomendação */}
                    <td className="px-6 py-4 text-sm">
                      {editingId === serie.id ? (
                        <input
                          type="url"
                          value={formData.url_recomendacao}
                          placeholder="Recomendação URL"
                          onChange={(e) => setFormData({ ...formData, url_recomendacao: e.target.value })}
                          className="w-full px-2 py-1 border rounded"
                        />
                      ) : serie.url_recomendacao ? (
                        <a href={serie.url_recomendacao} target="_blank" rel="noopener noreferrer">
                          <Play className="h-6 w-6 text-green-600" />
                        </a>
                      ) : null}
                    </td>

                    {/* Ações */}
                    <td className="px-6 py-4 text-sm">
                      {editingId === serie.id ? (
                        <div className="flex gap-2">
                          <button onClick={() => handleSave(serie.id)} className="text-green-600">
                            <Save className="h-5 w-5" />
                          </button>
                          <button onClick={() => setEditingId(null)} className="text-gray-600">
                            <X className="h-5 w-5" />
                          </button>
                        </div>
                      ) : (
                        <div className="flex gap-2">
                          <button onClick={() => handleEdit(serie)} className="text-blue-600">
                            <Edit2 className="h-5 w-5" />
                          </button>
                          <button onClick={() => handleDelete(serie.id)} className="text-red-600">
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

export default AdminSeries;
