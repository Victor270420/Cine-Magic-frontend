// FilmeDetalhes.jsx
// Página de detalhes de um filme com comentários, respostas em thread, avaliações e nome do usuário exibido.
import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Film,
  Star,
  Play,
  ArrowLeft,
  MessageSquare,
  Send,
  Trash2,
  Edit2
} from 'lucide-react';
import { movieService } from '../services/movieService';
import { commentService } from '../services/commentService';
import { ratingService } from '../services/ratingService';
import { useAuth } from '../contexts/AuthContext';

/*
  Funcionalidades:
  - Carrega filme, comentários e avaliações ao montar.
  - Exibe nome do autor do comentário se o backend retornar "usuario_nome" (to_dict do modelo já inclui).
  - Suporta respostas (parent_id) e agrupa comentários em árvore.
  - Respostas podem ser exibidas/ocultadas (com contadores estilo YouTube).
  - Autor e admin podem deletar comentários.
  - Formulário para novo comentário e respostas.
  - Mantém avaliação por nota de 0-10.
*/

const FilmeDetalhes = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated, user } = useAuth();

  const [movie, setMovie] = useState(null);
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);

  // comentário raiz
  const [commentText, setCommentText] = useState('');

  // avaliações
  const [rating, setRating] = useState(0);
  const [userRating, setUserRating] = useState(null);

  // replies state: controle de caixas abertas e textos por commentId
  const [replyOpen, setReplyOpen] = useState({}); // { [commentId]: true/false }
  const [replyText, setReplyText] = useState({}); // { [commentId]: text }
  const [showReplies, setShowReplies] = useState({}); // { [commentId]: true/false }

  useEffect(() => {
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const loadData = async () => {
    try {
      setLoading(true);
      const [movieData, commentsData, ratingsData] = await Promise.all([
        movieService.getMovie(id),
        commentService.listComments('filme', id),
        ratingService.listRatings('filme', id)
      ]);

      setMovie(movieData);
      setComments(Array.isArray(commentsData) ? commentsData : []);

      // pega nota do usuário se existir
      if (isAuthenticated && user && Array.isArray(ratingsData)) {
        const ur = ratingsData.find(r => r.id_usuario === user.id || r.id_usuario === Number(user.id));
        if (ur) {
          setUserRating(ur);
          setRating(ur.nota);
        } else {
          setUserRating(null);
          setRating(0);
        }
      }
    } catch (err) {
      console.error('Erro ao carregar dados:', err);
    } finally {
      setLoading(false);
    }
  };

  // ----- Helpers para árvore de comentários -----
  const buildTree = (list = []) => {
    const map = {};
    list.forEach(c => {
      map[c.id] = { ...c, children: [] };
    });
    const roots = [];
    list.forEach(c => {
      if (c.parent_id) {
        if (map[c.parent_id]) {
          map[c.parent_id].children.push(map[c.id]);
        } else {
          // parent não existe (fallback)
          roots.push(map[c.id]);
        }
      } else {
        roots.push(map[c.id]);
      }
    });

    // Ordena por data: mais recentes primeiro
    const sortFn = (a, b) => new Date(b.data_comentario) - new Date(a.data_comentario);
    const walkSort = arr => {
      arr.sort(sortFn);
      arr.forEach(n => walkSort(n.children));
    };
    walkSort(roots);
    return roots;
  };

  const commentTree = buildTree(comments || []);

  const isAdmin = (u) => !!(u && (u.tipo === 'admin' || u.tipo_usuario === 'admin'));

  // ----- CRUD Comentários -----

  // cria comentário raiz
  const handleSubmitComment = async (e) => {
    e && e.preventDefault();
    const text = (commentText || '').trim();
    if (!text) return;
    if (!isAuthenticated) {
      alert('Faça login para comentar.');
      return;
    }
    try {
      await commentService.createComment({
        tipo: 'filme',
        id_referencia: parseInt(id, 10),
        comentario: text
      });
      setCommentText('');
      await loadData();
    } catch (err) {
      console.error('Erro ao criar comentário:', err);
      alert('Erro ao criar comentário. Por favor, tente novamente.');
    }
  };

  // cria resposta com parent_id
  const handleSubmitReply = async (parentId) => {
    const txt = (replyText[parentId] || '').trim();
    if (!txt) return;
    if (!isAuthenticated) {
      alert('Faça login para responder.');
      return;
    }
    try {
      await commentService.createComment({
        tipo: 'filme',
        id_referencia: parseInt(id, 10),
        comentario: txt,
        parent_id: parentId
      });
      // limpar
      setReplyText(prev => ({ ...prev, [parentId]: '' }));
      setReplyOpen(prev => ({ ...prev, [parentId]: false }));
      setShowReplies(prev => ({ ...prev, [parentId]: true }));
      await loadData();
    } catch (err) {
      console.error('Erro ao criar resposta:', err);
      alert('Erro ao criar resposta.');
    }
  };

  // deleta comentário (autor ou admin)
  const handleDeleteComment = async (commentId) => {
    if (!window.confirm('Tem certeza que deseja excluir este comentário?')) return;
    try {
      await commentService.deleteComment(commentId);
      await loadData();
    } catch (err) {
      console.error('Erro ao deletar comentário:', err);
      alert('Erro ao deletar comentário.');
    }
  };

  // cria/atualiza rating
  const handleSubmitRating = async () => {
    if (!rating || !isAuthenticated) return;
    try {
      await ratingService.createOrUpdateRating({
        tipo: 'filme',
        id_referencia: parseInt(id, 10),
        nota: rating
      });
      await loadData();
    } catch (err) {
      console.error('Erro ao avaliar:', err);
      alert('Erro ao avaliar. Por favor, tente novamente.');
    }
  };

  // ----- Render comentário (recursivo) -----
  const renderComment = (c, level = 0) => {
    const authorName = c.usuario_nome || `Usuário #${c.id_usuario}`;
    const canDelete = !!(user && (user.id === c.id_usuario || Number(user.id) === c.id_usuario || isAdmin(user)));
    const childrenCount = (c.children && c.children.length) || 0;

    return (
      <div key={c.id} className={`p-4 border border-gray-200 rounded-lg ${level > 0 ? 'ml-6' : ''}`}>
        <div className="flex items-start justify-between mb-2">
          <div>
            <p className="font-semibold text-gray-900">{authorName}</p>
            <p className="text-sm text-gray-500">{new Date(c.data_comentario).toLocaleDateString('pt-BR')}</p>
          </div>

          {canDelete && (
            <button
              onClick={() => handleDeleteComment(c.id)}
              className="text-red-600 hover:text-red-700"
              title="Apagar comentário"
            >
              <Trash2 className="h-5 w-5" />
            </button>
          )}
        </div>

        <p className="text-gray-700 mb-3 whitespace-pre-line">{c.comentario}</p>

        <div className="flex items-center gap-3">
          {isAuthenticated && (
            <button
              onClick={() => setReplyOpen(prev => ({ ...prev, [c.id]: !prev[c.id] }))}
              className="text-sm text-purple-600 hover:underline"
            >
              Responder
            </button>
          )}

          {childrenCount > 0 && (
            <button
              onClick={() => setShowReplies(prev => ({ ...prev, [c.id]: !prev[c.id] }))}
              className="text-sm text-gray-600 hover:underline"
            >
              {showReplies[c.id] ? `Ocultar respostas` : `Ver ${childrenCount} ${childrenCount > 1 ? 'respostas' : 'resposta'}`}
            </button>
          )}
        </div>

        {/* caixa de resposta */}
        {replyOpen[c.id] && (
          <div className="mt-3">
            <textarea
              value={replyText[c.id] || ''}
              onChange={(e) => setReplyText(prev => ({ ...prev, [c.id]: e.target.value }))}
              rows="3"
              className="w-full p-3 border border-gray-300 rounded-md mb-2"
              placeholder="Escreva sua resposta..."
            />
            <div className="flex gap-2">
              <button
                onClick={() => handleSubmitReply(c.id)}
                className="px-3 py-2 bg-purple-600 text-white rounded-md"
              >
                Enviar resposta
              </button>
              <button
                onClick={() => setReplyOpen(prev => ({ ...prev, [c.id]: false }))}
                className="px-3 py-2 bg-gray-200 rounded-md"
              >
                Cancelar
              </button>
            </div>
          </div>
        )}

        {/* respostas (filhos) */}
        {childrenCount > 0 && showReplies[c.id] && (
          <div className="mt-4 space-y-3">
            {c.children.map(child => renderComment(child, level + 1))}
          </div>
        )}
      </div>
    );
  };

  // ----- Loading / not found -----
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div>
      </div>
    );
  }

  if (!movie) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Filme não encontrado</h2>
          <Link to="/filmes" className="text-purple-600 hover:text-purple-700">Voltar para filmes</Link>
        </div>
      </div>
    );
  }

  // ----- JSX principal -----
  return (
    <div className="min-h-screen bg-gray-50 pt-24 pb-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <Link to="/filmes" className="inline-flex items-center gap-2 text-purple-600 hover:text-purple-700 mb-6">
          <ArrowLeft className="h-5 w-5" /> Voltar
        </Link>

        <div className="bg-white rounded-xl shadow-lg overflow-hidden mb-8">
          <div className="md:flex">
            <div className="md:w-1/3">
              {movie.url_poster ? (
                <img src={movie.url_poster} alt={movie.nome} className="w-full h-96 md:h-full object-cover" />
              ) : (
                <div className="w-full h-96 md:h-full flex items-center justify-center bg-gradient-to-br from-purple-400 to-pink-400">
                  <Film className="h-24 w-24 text-white" />
                </div>
              )}
            </div>

            <div className="md:w-2/3 p-8">
              <h1 className="text-4xl font-bold text-gray-900 mb-4">{movie.nome}</h1>

              <div className="flex items-center gap-4 mb-4">
                <div className="flex items-center gap-2">
                  <Star className="h-6 w-6 text-yellow-500 fill-yellow-500" />
                  <span className="text-2xl font-bold">{movie.avaliacao_media || 0}</span>
                </div>

                <span className="px-4 py-2 bg-purple-100 text-purple-700 rounded-full font-semibold">{movie.categoria}</span>
              </div>

              <p className="text-gray-700 text-lg mb-6 whitespace-pre-line">{movie.descricao}</p>

              {movie.bilheteria && (
                <p className="text-gray-600 mb-4">
                  <strong>Bilheteria:</strong> R$ {Number(movie.bilheteria).toLocaleString('pt-BR')}
                </p>
              )}

              {movie.url_trailer && (
                <a
                  href={movie.url_trailer}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-6 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
                >
                  <Play className="h-5 w-5" /> Assistir Trailer
                </a>
              )}

              {/* Avaliação do usuário */}
              {isAuthenticated && (
                <div className="mt-8 p-4 bg-gray-50 rounded-lg">
                  <h3 className="font-semibold mb-4">Sua Avaliação</h3>
                  <div className="flex items-center gap-2 mb-4">
                    {[1,2,3,4,5,6,7,8,9,10].map(s => (
                      <button
                        key={s}
                        onClick={() => setRating(s)}
                        className={`p-1 ${rating >= s ? 'text-yellow-500' : 'text-gray-300'}`}
                        aria-label={`Nota ${s}`}
                      >
                        <Star className={`h-6 w-6 ${rating >= s ? 'fill-current' : ''}`} />
                      </button>
                    ))}
                    <span className="ml-2 font-semibold">{rating}/10</span>
                  </div>
                  <button onClick={handleSubmitRating} className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700">
                    {userRating ? 'Atualizar Avaliação' : 'Avaliar'}
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Comentários */}
        <div className="bg-white rounded-xl shadow-lg p-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center gap-2">
            <MessageSquare className="h-6 w-6" /> Comentários ({comments.length})
          </h2>

          {/* Form comentário raiz */}
          {isAuthenticated ? (
            <form onSubmit={handleSubmitComment} className="mb-8">
              <textarea
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                placeholder="Escreva seu comentário..."
                className="w-full p-4 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 mb-4"
                rows="4"
              />
              <button type="submit" className="px-6 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 flex items-center gap-2">
                <Send className="h-5 w-5" /> Enviar Comentário
              </button>
            </form>
          ) : (
            <div className="mb-8 p-4 bg-gray-100 rounded-lg text-center">
              <p className="text-gray-700">
                <Link to="/login" className="text-purple-600 hover:text-purple-700 font-semibold">Faça login</Link> para comentar
              </p>
            </div>
          )}

          {/* Lista em árvore */}
          <div className="space-y-4">
            {commentTree.length > 0 ? (
              commentTree.map(c => renderComment(c))
            ) : (
              <p className="text-center text-gray-500 py-8">Nenhum comentário ainda. Seja o primeiro a comentar!</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default FilmeDetalhes;
