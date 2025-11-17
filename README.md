AvaliaFilmes — Front-end (Vite + React + Axios + Tailwind + shadcn)

Front-end da aplicação AvaliaFilmes — SPA criada com Vite + React (JS), comunicação por Axios com a API, estilos com Tailwind CSS e componentes baseados em shadcn/ui. Contém páginas públicas, autenticação, área administrativa e consumo dos serviços do back-end (filmes, séries, comentários, avaliações).

🌐 Visão geral

O front-end consome a API do back-end (prefixo padrão VITE_API_URL) para:

Autenticar usuários (registro / login / logout / recuperação de senha)

Listar filmes/séries e mostrar detalhes

Criar e responder comentários (threaded)

Criar/atualizar/remover avaliações (0–10)

Painéis administrativos (CRUD de filmes, séries e usuários)

A autenticação é baseada em JWT: o token é armazenado e injetado automaticamente em cada requisição via Axios.

🛠️ Tecnologias

Vite + React (JavaScript)

Axios

Tailwind CSS

shadcn/ui (componentes base)

React Router

Context API + useReducer (AuthContext)

Optional: tools (Prettier, ESLint)

✅ Pré-requisitos

Node.js 16+ (recomendo 18+)

npm / yarn / pnpm

Back-end rodando e acessível (variável VITE_API_URL apontando para ele)

▶ Como rodar (desenvolvimento)
# 1. entrar na pasta do front-end
cd FRONT-END

# 2. instalar dependências
npm install
# ou
yarn
# ou
pnpm install

# 3. criar .env na raiz do front-end
# (ver seção "Config e variáveis de ambiente" abaixo)

# 4. rodar
npm run dev
# abre em http://localhost:5173 por padrão (Vite)

📦 Build & Preview (produção local)
npm run build
npm run preview


Configure VITE_API_URL nas envs do provedor (Vercel/Netlify/etc) antes do deploy.

🗂️ Estrutura do projeto (o que você informou)
public/                  # imagens estáticas
src/
  components/
    Footer.jsx
    Header.jsx
    ProtectedRoute.jsx
    SearchBar.jsx
  config/
    env.js               # export const config = { API_URL, FRONTEND_URL }
  contexts/
    AuthContext.jsx
  hooks/                 # atualmente vazio (placeholders)
  layouts/
    MainLayout.jsx
  pages/
    Home.jsx
    Filmes.jsx
    FilmeDetalhes.jsx
    Series.jsx
    SerieDetalhes.jsx
    Login.jsx
    ForgotPassword.jsx     # não funcional no momento
    ResetPassword.jsx      # não funcional no momento
    Admin/
      AdminFilmes.jsx
      AdminSeries.jsx
      AdminUsuarios.jsx
  services/
    api.js
    authService.js
    movieService.js
    seriesService.js
    commentService.js
    ratingService.js
    userService.js
  styles/                 # Tailwind config + imports
  main.jsx
vite.config.js
tailwind.config.js
package.json

🔒 Config e variáveis de ambiente

Arquivo src/config/env.js (exemplo):

export const config = {
  API_URL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
  FRONTEND_URL: import.meta.env.VITE_FRONTEND_URL || 'http://localhost:3000',
};


Crie .env na raiz do front:

VITE_API_URL=http://localhost:5000/api
VITE_FRONTEND_URL=http://localhost:5173


Observação: Vite expõe apenas variáveis que começam com VITE_.

🔁 Lógica principal e comunicação com a API
1) api.js — instância Axios (interceptors)

baseURL configurado por VITE_API_URL.

Request interceptor: injeta token do localStorage em Authorization: Bearer <token>.

Response interceptor:

Log de erros para debug.

Para status 401 ou 422 remove token/user e redireciona para /login (se não estiver já em /login).

Exemplo (simplificado):

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token.trim()}`;
  return config;
});

api.interceptors.response.use((res) => res, (err) => {
  if (err.response?.status === 401 || err.response?.status === 422) {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    if (window.location.pathname !== '/login') window.location.href = '/login';
  }
  return Promise.reject(err);
});


Ponto importante: no deploy/produção, avaliar uso de cookies HttpOnly para maior segurança.

2) AuthContext.jsx — controle de sessão

useReducer com ações: LOGIN_START, LOGIN_SUCCESS, LOGIN_FAILURE, LOGOUT, SET_LOADING, CLEAR_ERROR.

No mount, reidrata o estado se token e user existirem no localStorage.

login, register, logout expostos para componentes.

isAdmin derivado de user?.tipo === 'admin'.

Boas práticas:

Trate loading e error para melhorar UX.

Sempre limpar erros após exibição (clearError()).

3) Services (ex.: authService, movieService, etc.)

Encapsulam chamadas HTTP.

Usam api (Axios) e retornam response.data.

Tratamento consistente de erros: throw error.response?.data || error.

Exemplo de uso em componente:

const { login } = useAuth();
await login({ email, senha });
// AuthContext salva token e user, e redireciona

4) Fluxos principais

Login

Usuário envia credenciais.

authService.login() → POST /auth/login.

Se sucesso: salva token e user no localStorage; AuthContext atualiza estado.

Axios passa token automaticamente a partir daí.

Comentários

commentService.listComments(tipo, id) → GET /comments?tipo=&id_referencia=

commentService.createComment({ tipo, id_referencia, comentario, parent_id }) → POST /comments (JWT obrigatório)

Avaliações

ratingService.createOrUpdateRating({ tipo, id_referencia, nota }) → POST /ratings

Após sucesso, re-buscar o item para atualizar avaliacao_media.

🧩 Componentes e páginas importantes

Header.jsx

Mostra links, botão de login/logout, e (se logado) nome do usuário.

Usa useAuth() para saber estado.

ProtectedRoute.jsx

Verifica isAuthenticated e (opcionalmente) isAdmin para renderizar rota protegida.

Redireciona para /login quando necessário.

SearchBar.jsx

Gera queries e altera rotas para ?search=... ou chama movieService.listMovies.

MainLayout.jsx

Envolvente comum (Header + Footer + Outlet).

Pages

Home, Filmes, Series, FilmeDetalhes, SerieDetalhes: consumem services para carregar dados e mostrar UI.

Login, ForgotPassword, ResetPassword (atenção: Forgot/Reset precisam ser verificados).

Admin/* — telas administrativas (protegidas).

🧭 Administração e proteção de rotas

Roteamento com React Router:

Rotas públicas: Home, listagens, detalhes.

Rotas protegidas: criar comentário/avaliar (usuário logado).

Rotas admin: painel e CRUD (verificar isAdmin).

Implementação típica:

<ProtectedRoute isAllowed={isAuthenticated}>
  <CreateComment />
</ProtectedRoute>

<ProtectedRoute isAllowed={isAdmin}>
  <AdminPanel />
</ProtectedRoute>

🎨 UI — Tailwind + shadcn

Tailwind: utilitários para layout, responsividade e design.

shadcn/ui: componentes prontos (Cards, Buttons, Modals). Use para acelerar construção de UI consistente.

Configure tailwind.config.js e importe index.css (com @tailwind base; @tailwind components; @tailwind utilities;) em main.jsx.

🛠 Debugging & problemas conhecidos
ForgotPassword / ResetPassword não funcionando?

Causas comuns e como checar:

Back-end não retornando token:

Em dev, backend pode optar por retornar token no corpo (se SMTP não configurado). Verifique POST /api/auth/forgot-password respostas no Postman.

Front-end esperando token via email:

Se backend não devolver token em dev, o front deve apenas mostrar mensagem “verifique o e-mail” — e o fluxo de reset depende do email real.

Query param do token:

ResetPassword.jsx precisa obter token da URL:

const [searchParams] = useSearchParams();
const token = searchParams.get('token');


Se token estiver nulo, mostrar instrução clara.

CORS e headers:

Verifique logs do back-end (erro de envio de email ou de CORS).

Testes manuais:

Use Postman para:

POST /api/auth/forgot-password (verificar se retorna token em dev)

POST /api/auth/reset-password (enviar token + nova senha)

🔐 Boas práticas / Produção

Token storage: considere cookies HttpOnly para maior segurança.

CSRF: se migrar para cookies, implementar proteção CSRF.

HTTPS: obrigatório em produção.

Rate limiting: proteger endpoints sensíveis (login, forgot-password).

Validations: front e back devem validar (client-side para UX; server-side para segurança).

Monitoring: Sentry/LogRocket para erros de produção.

Accessibility: aria labels, contraste, navegabilidade por teclado.