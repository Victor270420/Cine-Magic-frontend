// SerieDetalhes.jsx
// Página de detalhes de uma série com comentários, respostas (thread), avaliações e nome do usuário exibido.
// Mantém animações com framer-motion e usa seus serviços (seriesService, commentService, ratingService).
import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Tv,
  Star,
  Play,
  ArrowLeft,
  MessageSquare,
  Send,
  Trash2,
  X
} from 'lucide-react';
import { seriesService } from '../services/seriesService';
import { commentService } from '../services/commentService';
import { ratingService } from '../services/ratingService';
import { useAuth } from '../contexts/AuthContext';

/*
  Comportamento:
  - Carrega série, comentários e avaliações ao montar.
  - Exibe nome do autor do comentário se o backend retornar "usuario_nome" (to_dict do modelo já inclui).
  - Suporta reply (resposta) com parent_id (campo parent_id nos models).
  - Respostas são agrupadas em árvore e exibidas com botão "Ver X respostas" (recolhível).
  - Autor e admins podem deletar comentários.
  - Formulário para novo comentário e para responder a comentários.
  - Mantém animações e estilo parecido com o layout anterior.
*/

const SerieDetalhes = () => {
  const { id } = useParams();
  const { isAuthenticated, user } = useAuth();
  const [serie, setSerie] = useState(null);

  // lista plana de comentários vindos da API
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);

  // novo comentário do usuário (nivel raiz)
  const [commentText, setCommentText] = useState('');

  // avaliação
  const [rating, setRating] = useState(0);
  const [userRating, setUserRating] = useState(null);

  // estados para respostas: controle de quais caixas estão abertas e textos
  // replyOpen: { [commentId]: true|false }
  // replyText: { [commentId]: string }
  const [replyOpen, setReplyOpen] = useState({});
  const [replyText, setReplyText] = useState({});

  // controle de mostrar/ocultar respostas (tipo YouTube)
  // showReplies: { [commentId]: true|false } - controla se filhos estão visíveis
  const [showReplies, setShowReplies] = useState({});

  useEffect(() => {
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  // ----- Função que carrega série, comentários e avaliações -----
  const loadData = async () => {
    try {
      setLoading(true);

      // busca simultânea: série, comentários e avaliações
      const [serieData, commentsData, ratingsData] = await Promise.all([
        seriesService.getSeries(id),
        commentService.listComments('serie', id),
        ratingService.listRatings('serie', id)
      ]);

      setSerie(serieData);
      setComments(Array.isArray(commentsData) ? commentsData : []);

      // se usuário autenticado, buscar nota dele (se existir)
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

  // ----- Helpers -----

  // Constroi uma árvore de comentários (cada nó tem children[])
  const buildTree = (list = []) => {
    const map = {};
    list.forEach(c => {
      map[c.id] = { ...c, children: [] };
    });
    const roots = [];
    list.forEach(c => {
      if (c.parent_id) {
        // se parent existe, empilha como child
        if (map[c.parent_id]) {
          map[c.parent_id].children.push(map[c.id]);
        } else {
          // parent não encontrado: trata como root (fallback)
          roots.push(map[c.id]);
        }
      } else {
        roots.push(map[c.id]);
      }
    });

    // ordenar: comentários mais recentes primeiro (você pode inverter se quiser o contrário)
    const sortFn = (a, b) => new Date(b.data_comentario) - new Date(a.data_comentario);
    const walkSort = arr => {
      arr.sort(sortFn);
      arr.forEach(n => walkSort(n.children));
    };
    walkSort(roots);
    return roots;
  };

  const commentTree = buildTree(comments || []);

  // verifica se usuário é admin (sua propriedade pode ser tipo or tipo_usuario)
  const isAdmin = (u) => !!(u && (u.tipo === 'admin' || u.tipo_usuario === 'admin'));

  // ----- CRUD de comentários (front chama serviços) -----

  // cria comentário raiz
  const handleSubmitComment = async (e) => {
    e && e.preventDefault();
    if (!commentText.trim()) return;
    if (!isAuthenticated) {
      alert('Faça login para comentar.');
      return;
    }
    try {
      await commentService.createComment({
        tipo: 'serie',
        id_referencia: parseInt(id, 10),
        comentario: commentText.trim()
      });
      setCommentText('');
      await loadData();
    } catch (err) {
      console.error('Erro ao criar comentário:', err);
      alert('Erro ao criar comentário.');
    }
  };

  // cria resposta (parent_id definido)
  const handleSubmitReply = async (parentId) => {
    const txt = (replyText[parentId] || '').trim();
    if (!txt) return;
    if (!isAuthenticated) {
      alert('Faça login para responder.');
      return;
    }
    try {
      await commentService.createComment({
        tipo: 'serie',
        id_referencia: parseInt(id, 10),
        comentario: txt,
        parent_id: parentId
      });
      // limpa estado local da reply
      setReplyText(prev => ({ ...prev, [parentId]: '' }));
      setReplyOpen(prev => ({ ...prev, [parentId]: false }));
      setShowReplies(prev => ({ ...prev, [parentId]: true })); // mostra respostas assim que postar
      await loadData();
    } catch (err) {
      console.error('Erro ao criar resposta:', err);
      alert('Erro ao criar resposta.');
    }
  };

  // deleta comentário (somente autor ou admin)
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
        tipo: 'serie',
        id_referencia: parseInt(id, 10),
        nota: rating
      });
      await loadData();
    } catch (err) {
      console.error('Erro ao avaliar:', err);
      alert('Erro ao avaliar.');
    }
  };

  // ----- Render de um comentário (recursivo) -----
  const renderComment = (c, level = 0) => {
    // nome do autor: se o backend retornou "usuario_nome" (to_dict), exibe; senão mostra Usuário #id
    const authorName = c.usuario_nome || `Usuário #${c.id_usuario}`;

    // identifica se o usuário logado é autor (ou admin) pra mostrar delete
    const canDelete = !!(user && (user.id === c.id_usuario || Number(user.id) === c.id_usuario || isAdmin(user)));

    // botão ver/ocultar respostas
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

          {/* mostrar contador de respostas com comportamento tipo YouTube */}
          {childrenCount > 0 && (
            <button
              onClick={() => setShowReplies(prev => ({ ...prev, [c.id]: !prev[c.id] }))}
              className="text-sm text-gray-600 hover:underline"
            >
              {showReplies[c.id] ? `Ocultar respostas` : `Ver ${childrenCount} ${childrenCount > 1 ? 'respostas' : 'resposta'}`}
            </button>
          )}
        </div>

        {/* caixa de resposta (se aberta) */}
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

        {/* lista de respostas (filhos) - só renderiza se showReplies true */}
        {childrenCount > 0 && showReplies[c.id] && (
          <div className="mt-4 space-y-3">
            {c.children.map(child => renderComment(child, level + 1))}
          </div>
        )}
      </div>
    );
  };

  // ----- Loading / not found UI -----
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div>
      </div>
    );
  }

  if (!serie) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Série não encontrada</h2>
          <Link to="/series" className="text-purple-600 hover:text-purple-700">Voltar para séries</Link>
        </div>
      </div>
    );
  }

  // ----- JSX principal -----
  return (
    <div className="min-h-screen bg-gray-50 pt-24 pb-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <Link to="/series" className="inline-flex items-center gap-2 text-purple-600 hover:text-purple-700 mb-6">
          <ArrowLeft className="h-5 w-5" /> Voltar
        </Link>

        {/* Card principal com poster e informações */}
        <div className="bg-white rounded-xl shadow-lg overflow-hidden mb-8">
          <div className="md:flex">
            <div className="md:w-1/3">
              {serie.url_poster ? (
                <img src={serie.url_poster} alt={serie.nome} className="w-full h-96 md:h-full object-cover" />
              ) : (
                <div className="w-full h-96 md:h-full flex items-center justify-center bg-gradient-to-br from-purple-400 to-pink-400">
                  <Tv className="h-24 w-24 text-white" />
                </div>
              )}
            </div>

            <div className="md:w-2/3 p-8">
              <h1 className="text-4xl font-bold text-gray-900 mb-4">{serie.nome}</h1>

              <div className="flex items-center gap-4 mb-4">
                <div className="flex items-center gap-2">
                  <Star className="h-6 w-6 text-yellow-500 fill-yellow-500" />
                  <span className="text-2xl font-bold">{serie.avaliacao_media || 0}</span>
                </div>

                <span className="px-4 py-2 bg-purple-100 text-purple-700 rounded-full font-semibold">{serie.categoria}</span>
                <span className="px-4 py-2 bg-pink-100 text-pink-700 rounded-full font-semibold">{serie.streaming}</span>
              </div>

              <p className="text-gray-700 text-lg mb-6 whitespace-pre-line">{serie.descricao}</p>

              {serie.url_trailer && (
                <a
                  href={serie.url_trailer}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-6 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
                >
                  <Play className="h-5 w-5" /> Assistir Trailer
                </a>
              )}

              {/* Avaliação do usuário (se logado) */}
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

          {/* Formulário de novo comentário */}
          {isAuthenticated ? (
            <form onSubmit={handleSubmitComment} className="mb-8">
              <textarea
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                placeholder="Escreva seu comentário..."
                className="w-full p-4 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 mb-4"
                rows="4"
              />
              <div className="flex items-center gap-4">
                <button type="submit" className="px-6 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 flex items-center gap-2">
                  <Send className="h-5 w-5" /> Enviar Comentário
                </button>
                {/* botão para limpar */}
                <button
                  type="button"
                  onClick={() => setCommentText('')}
                  className="px-4 py-2 bg-gray-100 rounded-lg"
                >
                  Limpar
                </button>
              </div>
            </form>
          ) : (
            <div className="mb-8 p-4 bg-gray-100 rounded-lg text-center">
              <p className="text-gray-700">
                <Link to="/login" className="text-purple-600 hover:text-purple-700 font-semibold">Faça login</Link> para comentar
              </p>
            </div>
          )}

          {/* Lista (árvore) de comentários */}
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

export default SerieDetalhes;
