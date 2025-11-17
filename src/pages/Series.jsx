import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Tv, Star, Search } from 'lucide-react';
import { seriesService } from '../services/seriesService';

const Series = () => {
  const [series, setSeries] = useState([]);
  const [filteredSeries, setFilteredSeries] = useState([]);
  const [categorias, setCategorias] = useState([]);
  const [streamings, setStreamings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategoria, setSelectedCategoria] = useState('');
  const [selectedStreaming, setSelectedStreaming] = useState('');

  useEffect(() => {
    loadSeries();
  }, []);

  // Filtra localmente sempre que algo mudar
  useEffect(() => {
    filtrarSeries();
  }, [searchTerm, selectedCategoria, selectedStreaming, series]);

  const loadSeries = async () => {
    try {
      setLoading(true);
      const data = await seriesService.listSeries();

      if (Array.isArray(data)) {
        setSeries(data);
      } else {
        setSeries(data.items || []);
      }

      // Extrair categorias e streamings únicos
      const categoriasUnicas = [
        ...new Set((data.items || data).map((s) => s.categoria).filter(Boolean)),
      ];
      const streamingsUnicos = [
        ...new Set((data.items || data).map((s) => s.streaming).filter(Boolean)),
      ];

      setCategorias(categoriasUnicas);
      setStreamings(streamingsUnicos);
    } catch (error) {
      console.error('Erro ao carregar séries:', error);
    } finally {
      setLoading(false);
    }
  };

  const filtrarSeries = () => {
    let filtradas = [...series];

    if (searchTerm) {
      filtradas = filtradas.filter((serie) =>
        serie.nome.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (selectedCategoria) {
      filtradas = filtradas.filter(
        (serie) => serie.categoria?.toLowerCase() === selectedCategoria.toLowerCase()
      );
    }

    if (selectedStreaming) {
      filtradas = filtradas.filter(
        (serie) => serie.streaming?.toLowerCase() === selectedStreaming.toLowerCase()
      );
    }

    setFilteredSeries(filtradas);
  };

  return (
    <div className="min-h-screen bg-gray-50 pt-24 pb-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <h1 className="text-4xl font-bold text-gray-900 mb-4">Séries</h1>

          {/* Filtros */}
          <div className="flex flex-col md:flex-row gap-4 mb-6">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
              <input
                type="text"
                placeholder="Buscar séries..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              />
            </div>

            <select
              value={selectedCategoria}
              onChange={(e) => setSelectedCategoria(e.target.value)}
              className="px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent bg-white min-w-[200px]"
            >
              <option value="">Todas as categorias</option>
              {categorias.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>

            <select
              value={selectedStreaming}
              onChange={(e) => setSelectedStreaming(e.target.value)}
              className="px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent bg-white min-w-[200px]"
            >
              <option value="">Todos os streamings</option>
              {streamings.map((stream) => (
                <option key={stream} value={stream}>
                  {stream}
                </option>
              ))}
            </select>
          </div>
        </motion.div>

        {loading ? (
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto"></div>
          </div>
        ) : filteredSeries.length === 0 ? (
          <p className="text-center text-gray-600">Nenhuma série encontrada.</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {filteredSeries.map((serie, index) => (
              <motion.div
                key={serie.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                className="bg-white rounded-xl shadow-lg overflow-hidden hover:shadow-xl transition-shadow"
              >
                <Link to={`/serie/${serie.id}`}>
                  <div className="relative h-80 bg-gray-200">
                    {serie.url_poster ? (
                      <img
                        src={serie.url_poster}
                        alt={serie.nome}
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          e.target.src = 'https://via.placeholder.com/400x600?text=Sem+Imagem';
                        }}
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-purple-400 to-pink-400">
                        <Tv className="h-16 w-16 text-white" />
                      </div>
                    )}
                    <div className="absolute top-4 right-4 bg-white/90 backdrop-blur-sm px-3 py-1 rounded-full flex items-center gap-1">
                      <Star className="h-4 w-4 text-yellow-500 fill-yellow-500" />
                      <span className="text-sm font-semibold">
                        {serie.avaliacao_media || 0}
                      </span>
                    </div>
                  </div>
                  <div className="p-4">
                    <h3 className="text-lg font-bold text-gray-900 mb-2">{serie.nome}</h3>
                    <p className="text-gray-600 text-sm mb-3 line-clamp-2">
                      {serie.descricao}
                    </p>
                    <div className="flex items-center justify-between flex-wrap gap-2">
                      <span className="px-3 py-1 bg-purple-100 text-purple-700 rounded-full text-xs font-semibold">
                        {serie.categoria}
                      </span>
                      <span className="px-3 py-1 bg-pink-100 text-pink-700 rounded-full text-xs font-semibold">
                        {serie.streaming}
                      </span>
                    </div>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Series;
