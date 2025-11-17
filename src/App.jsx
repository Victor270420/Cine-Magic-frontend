// App.jsx
// Componente principal da aplicação com configuração de rotas
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import MainLayout from './layouts/MainLayout';
import ProtectedRoute from './components/ProtectedRoute';

// Páginas públicas
import Home from './pages/Home';
import Filmes from './pages/Filmes';
import Series from './pages/Series';
import FilmeDetalhes from './pages/FilmeDetalhes';
import SerieDetalhes from './pages/SerieDetalhes';
import Login from './pages/Login';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';

// Páginas administrativas
import AdminUsuarios from './pages/admin/AdminUsuarios';
import AdminFilmes from './pages/admin/AdminFilmes';
import AdminSeries from './pages/admin/AdminSeries';

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          {/* Rotas com layout principal */}
          <Route path="/" element={<MainLayout />}>
            <Route index element={<Home />} />
            <Route path="filmes" element={<Filmes />} />
            <Route path="series" element={<Series />} />
            <Route path="filme/:id" element={<FilmeDetalhes />} />
            <Route path="serie/:id" element={<SerieDetalhes />} />
            
            {/* Rotas protegidas para admin */}
            <Route 
              path="admin/usuarios" 
              element={
                <ProtectedRoute requireAdmin={true}>
                  <AdminUsuarios />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="admin/filmes" 
              element={
                <ProtectedRoute requireAdmin={true}>
                  <AdminFilmes />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="admin/series" 
              element={
                <ProtectedRoute requireAdmin={true}>
                  <AdminSeries />
                </ProtectedRoute>
              } 
            />
          </Route>
          
          {/* Rotas de autenticação (sem layout principal) */}
          <Route path="/login" element={<Login />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password" element={<ResetPassword />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;
