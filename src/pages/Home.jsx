// Home.jsx
// Página inicial do site com trailers do YouTube em background + seção "Trailers em Destaque"
import { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Film, Tv, Star, ArrowRight, Play, X } from 'lucide-react';
import { movieService } from '../services/movieService';
import { seriesService } from '../services/seriesService';

const Home = () => {
  const [movies, setMovies] = useState([]);
  const [series, setSeries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedTrailer, setSelectedTrailer] = useState(null);

  // background video carousel state
  const [bgVideoIds, setBgVideoIds] = useState([]);
  const [currentBgIndex, setCurrentBgIndex] = useState(0);
  const bgIntervalRef = useRef(null);

  // Busca filmes e séries
  useEffect(() => {
    const loadData = async () => {
      try {
        const [moviesData, seriesData] = await Promise.all([
          movieService.listMovies(1, 6),
          seriesService.listSeries()
        ]);
        setMovies(moviesData.items || []);
        setSeries((seriesData && Array.isArray(seriesData) ? seriesData.slice(0, 6) : []));
      } catch (error) {
        console.error('Erro ao carregar dados:', error);
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, []);

  // Extrai ID do YouTube
  const getYouTubeId = (url) => {
    if (!url) return null;
    // regex robusto para várias formas de URL do YouTube
    const regExp = /^.*((youtu.be\/)|(v\/)|(\/u\/\w\/)|(embed\/)|(watch\?))\??v?=?([^#&?]*).*/;
    const match = url.match(regExp);
    return (match && match[7] && match[7].length === 11) ? match[7] : null;
  };

  // Monta lista de trailers para grid (mantém mesma lógica)
  const itemsWithTrailers = [
    ...movies.filter(m => m.url_trailer),
    ...series.filter(s => s.url_trailer)
  ].slice(0, 6);

  // Atualiza os vídeo-IDs de background com base nos trailers destacados.
  // Se não houver trailers, usa fallback (IDs arbitrários — pode trocar).
  useEffect(() => {
    const ids = itemsWithTrailers
      .map(i => getYouTubeId(i.url_trailer))
      .filter(Boolean);

    if (ids.length > 0) {
      setBgVideoIds(ids);
      setCurrentBgIndex(0);
    } else {
      // fallback — você pode trocar por IDs que preferir ou deixar vazio
      setBgVideoIds(['fdS1ZQ7WJMk', 'j1pBfCmmrCo', 'FOD2I-YuQ0c']);
      setCurrentBgIndex(0);
    }
  }, [movies, series]); // atualiza quando dados chegam

  // Rotação automática do background (20s por vídeo)
  useEffect(() => {
    if (bgIntervalRef.current) {
      clearInterval(bgIntervalRef.current);
      bgIntervalRef.current = null;
    }
    if (!bgVideoIds || bgVideoIds.length <= 1) return;

    bgIntervalRef.current = setInterval(() => {
      setCurrentBgIndex(prev => (prev + 1) % bgVideoIds.length);
    }, 20000); // 20 segundos

    return () => {
      if (bgIntervalRef.current) clearInterval(bgIntervalRef.current);
    };
  }, [bgVideoIds]);

  // abrir trailer no modal
  const openTrailer = (videoId, item) => {
    setSelectedTrailer({ videoId, item });
  };

  return (
    <div className="min-h-screen">
      {/* Hero Section with rotating YouTube background */}
      <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
        {/* Videos container */}
        <div className="absolute inset-0 w-full h-full overflow-hidden -z-10">
          {bgVideoIds.map((videoId, index) => (
            <div
              key={videoId}
              className={`absolute inset-0 w-full h-full transition-opacity duration-[2000ms] ${
                index === currentBgIndex ? 'opacity-100 z-0' : 'opacity-0 z-[-1] pointer-events-none'
              }`}
            >
              <iframe
                title={`bg-video-${index}`}
                className="absolute top-1/2 left-1/2 w-[177.78vh] h-[100vh] min-w-[100vw] min-h-[56.25vw]"
                src={`https://www.youtube.com/embed/${videoId}?autoplay=1&mute=1&loop=1&playlist=${videoId}&controls=0&rel=0&modestbranding=1&iv_load_policy=3&playsinline=1`}
                allow="autoplay; encrypted-media; picture-in-picture"
                style={{
                  transform: 'translate(-50%, -50%)',
                  border: 'none',
                  pointerEvents: 'none'
                }}
              />
            </div>
          ))}

          {/* leve overlay para contraste (não o degrade pesado) */}
          <div className="absolute inset-0 bg-black/30"></div>
        </div>
{/* Conteúdo do Hero (z-10) */}
<div className="relative z-30 w-full px-4 sm:px-6 md:px-16 text-left">
  <motion.div
    className="mt-48 md:mt-72 max-w-4xl ml-8 md:ml-16" // mais espaço do topo e largura maior
    initial={{ opacity: 0, y: 50 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.8 }}
  >
    <h1 className="text-5xl md:text-7xl font-bold text-white mb-6 drop-shadow-lg">
      <span className="block">Lumiére</span>
      <span className="block text-purple-400">Avalie seus filmes e séries favoritos</span>
    </h1>

    <div className="flex flex-col sm:flex-row gap-6 justify-start pt-20">
      <Link
        to="/filmes"
        className="border-2 border-white text-white hover:bg-white hover:text-purple-900 font-semibold py-4 px-8 rounded-lg transition-colors duration-200 text-lg md:text-xl"
      >
        Explorar Filmes
      </Link>
      <Link
        to="/series"
        className="border-2 border-white text-white hover:bg-white hover:text-purple-900 font-semibold py-4 px-8 rounded-lg transition-colors duration-200 text-lg md:text-xl"
      >
        Explorar Séries
      </Link>
    </div>
  </motion.div>
</div>


        {/* video indicators (pequenos bullets) */}
        {bgVideoIds.length > 1 && (
          <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 z-20 flex space-x-2">
            {bgVideoIds.map((_, idx) => (
              <button
                key={idx}
                onClick={() => setCurrentBgIndex(idx)}
                className={`h-2 rounded-full transition-all duration-300 ${
                  idx === currentBgIndex ? 'w-8 bg-white' : 'w-2 bg-white/50 hover:bg-white/75'
                }`}
                aria-label={`Vídeo ${idx + 1}`}
              />
            ))}
          </div>
        )}
      </section>

      {/* -------------------------------------------------- */}
      {/* Trailers Section (mantive exatamente a sua estrutura/funcionalidade) */}
      {/* -------------------------------------------------- */}
      {itemsWithTrailers.length > 0 && (
        <section className="py-16 bg-gradient-to-b from-gray-900 to-gray-800 text-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="text-center mb-12"
            >
              <h2 className="text-4xl font-bold mb-4">Trailers em Destaque</h2>
              <p className="text-gray-300 text-lg">Assista aos trailers dos nossos destaques</p>
            </motion.div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {itemsWithTrailers.map((item, index) => {
                const videoId = getYouTubeId(item.url_trailer);
                if (!videoId) return null;

                return (
                  <motion.div
                    key={`${item.tipo || 'item'}-${item.id}`}
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: index * 0.1 }}
                    className="bg-gray-800 rounded-xl overflow-hidden shadow-2xl hover:shadow-purple-500/50 transition-all duration-300 hover:scale-105 cursor-pointer"
                    onClick={() => openTrailer(videoId, item)}
                  >
                    <div className="relative aspect-video bg-black">
                      <img
                        src={`https://img.youtube.com/vi/${videoId}/maxresdefault.jpg`}
                        alt={item.nome}
                        className="w-full h-full object-cover opacity-75"
                        onError={(e) => {
                          e.target.src = `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`;
                        }}
                      />
                      <div className="absolute inset-0 flex items-center justify-center bg-black/40 hover:bg-black/20 transition-colors">
                        <div className="bg-white/90 rounded-full p-4 hover:bg-white transition-colors">
                          <Play className="h-12 w-12 text-purple-600 fill-purple-600" />
                        </div>
                      </div>
                    </div>
                    <div className="p-4">
                      <h3 className="font-bold text-lg mb-2 line-clamp-1">{item.nome}</h3>
                      <p className="text-gray-400 text-sm line-clamp-2">{item.descricao}</p>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* Modal de Trailer */}
      {selectedTrailer && (
        <div
          className="fixed inset-0 bg-black/90 z-50 flex items-center justify-center p-4"
          onClick={() => setSelectedTrailer(null)}
        >
          <div className="relative w-full max-w-4xl">
            <button
              onClick={() => setSelectedTrailer(null)}
              className="absolute -top-12 right-0 text-white hover:text-gray-300 transition-colors"
            >
              <X className="h-8 w-8" />
            </button>
            <div className="relative aspect-video bg-black rounded-lg overflow-hidden">
              <iframe
                src={`https://www.youtube.com/embed/${selectedTrailer.videoId}?autoplay=1&modestbranding=1&rel=0&showinfo=0&controls=1&fs=1&iv_load_policy=3&cc_load_policy=0`}
                title={selectedTrailer.item.nome}
                className="w-full h-full"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              ></iframe>
            </div>
            <div className="mt-4 text-white text-center">
              <h3 className="text-2xl font-bold">{selectedTrailer.item.nome}</h3>
            </div>
          </div>
        </div>
      )}

      {/* Filmes em Destaque (mantive sua seção original) */}
      <section className="py-20 bg-gradient-to-b from-white via-gray-50 to-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="flex items-center justify-between mb-12"
          >
            <div>
              <h2 className="text-4xl font-bold text-gray-900 mb-2">Filmes em Destaque</h2>
              <p className="text-gray-600">Os filmes mais avaliados pela comunidade</p>
            </div>
            <Link
              to="/filmes"
              className="hidden md:flex items-center gap-2 px-6 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 font-semibold transition-all shadow-lg hover:shadow-xl"
            >
              Ver todos
              <ArrowRight className="h-5 w-5" />
            </Link>
          </motion.div>
          {loading ? (
            <div className="text-center py-12">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto"></div>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
              {movies.map((movie, index) => (
                <motion.div
                  key={movie.id}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: index * 0.1 }}
                  className="bg-white rounded-2xl shadow-xl overflow-hidden hover:shadow-2xl transition-all duration-300 hover:-translate-y-2 group"
                >
                  <Link to={`/filme/${movie.id}`}>
                    <div className="relative h-64 bg-gray-200">
                      {movie.url_poster ? (
                        <img
                          src={movie.url_poster}
                          alt={movie.nome}
                          className="w-full h-full object-cover"
                          onError={(e) => {
                            e.target.src = 'https://via.placeholder.com/400x600?text=Sem+Imagem';
                          }}
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-purple-400 to-pink-400">
                          <Film className="h-16 w-16 text-white" />
                        </div>
                      )}
                      <div className="absolute top-4 right-4 bg-white/90 backdrop-blur-sm px-3 py-1 rounded-full flex items-center gap-1">
                        <Star className="h-4 w-4 text-yellow-500 fill-yellow-500" />
                        <span className="text-sm font-semibold">{movie.avaliacao_media || 0}</span>
                      </div>
                    </div>
                    <div className="p-4">
                      <h3 className="text-xl font-bold text-gray-900 mb-2">{movie.nome}</h3>
                      <p className="text-gray-600 text-sm mb-3 line-clamp-2">{movie.descricao}</p>
                      <div className="flex items-center justify-between">
                        <span className="px-3 py-1 bg-purple-100 text-purple-700 rounded-full text-xs font-semibold">
                          {movie.categoria}
                        </span>
                        {movie.url_trailer && (
                          <span className="flex items-center gap-1 text-purple-600 text-sm font-semibold">
                            <Play className="h-4 w-4" />
                            Trailer
                          </span>
                        )}
                      </div>
                    </div>
                  </Link>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Séries em Destaque */}
      <section className="py-20 bg-gradient-to-b from-gray-50 via-white to-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="flex items-center justify-between mb-12"
          >
            <div>
              <h2 className="text-4xl font-bold text-gray-900 mb-2">Séries em Destaque</h2>
              <p className="text-gray-600">As séries mais populares do momento</p>
            </div>
            <Link
              to="/series"
              className="hidden md:flex items-center gap-2 px-6 py-3 bg-pink-600 text-white rounded-lg hover:bg-pink-700 font-semibold transition-all shadow-lg hover:shadow-xl"
            >
              Ver todas
              <ArrowRight className="h-5 w-5" />
            </Link>
          </motion.div>
          {loading ? (
            <div className="text-center py-12">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto"></div>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
              {series.map((serie, index) => (
                <motion.div
                  key={serie.id}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: index * 0.1 }}
                  className="bg-white rounded-2xl shadow-xl overflow-hidden hover:shadow-2xl transition-all duration-300 hover:-translate-y-2 group"
                >
                  <Link to={`/serie/${serie.id}`}>
                    <div className="relative h-64 bg-gray-200">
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
                        <span className="text-sm font-semibold">{serie.avaliacao_media || 0}</span>
                      </div>
                    </div>
                    <div className="p-4">
                      <h3 className="text-xl font-bold text-gray-900 mb-2">{serie.nome}</h3>
                      <p className="text-gray-600 text-sm mb-3 line-clamp-2">{serie.descricao}</p>
                      <div className="flex items-center justify-between">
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
      </section>
    </div>
  );
};

export default Home;
