// SearchBar.jsx
// Componente de barra de pesquisa para buscar filmes e séries
import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, X, Film, Tv } from 'lucide-react';
import { movieService } from '../services/movieService';
import { seriesService } from '../services/seriesService';

const SearchBar = ({ isOpen, onClose }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('filmes'); // 'filmes' ou 'series'
  const navigate = useNavigate();
  const searchRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    if (isOpen && inputRef.current) {
      inputRef.current.focus();
    }
  }, [isOpen]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (searchRef.current && !searchRef.current.contains(event.target)) {
        onClose();
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen, onClose]);

  useEffect(() => {
    const search = async () => {
      if (searchTerm.length < 2) {
        setResults([]);
        return;
      }

      setLoading(true);
      try {
        if (activeTab === 'filmes') {
          const data = await movieService.listMovies(1, 10, { search: searchTerm });
          setResults(data.items || []);
        } else {
          const data = await seriesService.listSeries();
          const filtered = data.filter(item =>
            item.nome.toLowerCase().includes(searchTerm.toLowerCase()) ||
            item.descricao.toLowerCase().includes(searchTerm.toLowerCase())
          ).slice(0, 10);
          setResults(filtered);
        }
      } catch (error) {
        console.error('Erro ao buscar:', error);
        setResults([]);
      } finally {
        setLoading(false);
      }
    };

    const debounceTimer = setTimeout(search, 300);
    return () => clearTimeout(debounceTimer);
  }, [searchTerm, activeTab]);

  const handleResultClick = (item, type) => {
    navigate(`/${type === 'filmes' ? 'filme' : 'serie'}/${item.id}`);
    setSearchTerm('');
    setResults([]);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-start justify-center pt-20 px-4">
      <div
        ref={searchRef}
        className="bg-white rounded-xl shadow-2xl w-full max-w-2xl max-h-[80vh] overflow-hidden"
      >
        {/* Header */}
        <div className="p-4 border-b border-gray-200">
          <div className="flex items-center gap-2 mb-4">
            <Search className="h-5 w-5 text-gray-400" />
            <input
              ref={inputRef}
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Buscar filmes ou séries..."
              className="flex-1 outline-none text-lg"
            />
            <button
              onClick={onClose}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
          
          {/* Tabs */}
          <div className="flex gap-2">
            <button
              onClick={() => setActiveTab('filmes')}
              className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                activeTab === 'filmes'
                  ? 'bg-purple-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              <Film className="h-4 w-4 inline mr-2" />
              Filmes
            </button>
            <button
              onClick={() => setActiveTab('series')}
              className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                activeTab === 'series'
                  ? 'bg-purple-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              <Tv className="h-4 w-4 inline mr-2" />
              Séries
            </button>
          </div>
        </div>

        {/* Results */}
        <div className="overflow-y-auto max-h-[60vh]">
          {loading ? (
            <div className="p-8 text-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-600 mx-auto"></div>
            </div>
          ) : results.length > 0 ? (
            <div className="divide-y divide-gray-200">
              {results.map((item) => (
                <button
                  key={item.id}
                  onClick={() => handleResultClick(item, activeTab)}
                  className="w-full p-4 hover:bg-gray-50 transition-colors text-left flex items-center gap-4"
                >
                  {item.url_poster ? (
                    <img
                      src={item.url_poster}
                      alt={item.nome}
                      className="w-16 h-24 object-cover rounded"
                      onError={(e) => {
                        e.target.src = 'https://via.placeholder.com/64x96?text=Sem+Imagem';
                      }}
                    />
                  ) : (
                    <div className="w-16 h-24 bg-gradient-to-br from-purple-400 to-pink-400 rounded flex items-center justify-center">
                      {activeTab === 'filmes' ? (
                        <Film className="h-8 w-8 text-white" />
                      ) : (
                        <Tv className="h-8 w-8 text-white" />
                      )}
                    </div>
                  )}
                  <div className="flex-1">
                    <h3 className="font-semibold text-gray-900">{item.nome}</h3>
                    <p className="text-sm text-gray-500 line-clamp-2">{item.descricao}</p>
                    <div className="flex items-center gap-2 mt-2">
                      <span className="px-2 py-1 bg-purple-100 text-purple-700 rounded text-xs font-semibold">
                        {item.categoria}
                      </span>
                      {activeTab === 'series' && item.streaming && (
                        <span className="px-2 py-1 bg-pink-100 text-pink-700 rounded text-xs font-semibold">
                          {item.streaming}
                        </span>
                      )}
                    </div>
                  </div>
                </button>
              ))}
            </div>
          ) : searchTerm.length >= 2 ? (
            <div className="p-8 text-center text-gray-500">
              Nenhum resultado encontrado
            </div>
          ) : (
            <div className="p-8 text-center text-gray-400">
              Digite pelo menos 2 caracteres para buscar
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default SearchBar;

