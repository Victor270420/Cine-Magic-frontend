
// Header.jsx
// Componente de cabeçalho da aplicação com logo grande e troca de cor no scroll
import { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, X, User, LogOut, Search } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import SearchBar from './SearchBar';


const Header = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();


  // Detectar scroll para mudar estilo
  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);


  useEffect(() => {
    setIsMenuOpen(false);
    setIsUserMenuOpen(false);
  }, [location.pathname]);


  const handleLogout = () => {
    logout();
    navigate('/');
    setIsUserMenuOpen(false);
  };


  const menuItems = [
    { name: 'Home', path: '/' },
    { name: 'Filmes', path: '/filmes' },
    { name: 'Séries', path: '/series' },
  ];


  const isHomePage = location.pathname === '/';


  // Troca automática da logo conforme scroll
  const logoSrc = scrolled || !isHomePage
    ? '/preto.png'
    : '/Captura de tela 2025-11-10 131137.png';


  return (
    <motion.header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled || !isHomePage
          ? 'bg-white/95 backdrop-blur-md shadow-lg'
          : 'bg-transparent'
      }`}
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-24">
{/* Logo (grande e com troca automática) */}
<Link to="/" className="flex items-center space-x-4">
  <img
    src={scrolled || !isHomePage ? '/preto.png' : '/Captura de tela 2025-11-10 131137.png'}
    alt="Logo"
    className="h-28 md:h-32 lg:h-36 xl:h-40 w-auto object-contain transition-transform duration-300 hover:scale-105"
  />
</Link>




          {/* Navegação Desktop */}
          <nav className="hidden md:flex items-center space-x-4 h-16 justify-start" style={{ paddingRight: '100px' }}>
            {menuItems.map((item) => (
              <Link
                key={item.name}
                to={item.path}
                className={`px-4 py-2 rounded-lg font-medium transition-all duration-200 text-center ${
                  scrolled || !isHomePage
                    ? 'text-gray-700 hover:text-purple-600 hover:bg-gray-100'
                    : 'text-white/90 hover:text-white hover:bg-white/10'
                }`}
              >
                {item.name}
              </Link>
            ))}


            {isAuthenticated && isAdmin && (
              <>
                <Link
                  to="/admin/usuarios"
                  className={`px-4 py-2 rounded-lg font-medium transition-all duration-200 ${
                    scrolled || !isHomePage
                      ? 'text-gray-700 hover:text-purple-600 hover:bg-gray-100'
                      : 'text-white/90 hover:text-white hover:bg-white/10'
                  }`}
                >
                  Usuários
                </Link>
                <Link
                  to="/admin/filmes"
                  className={`px-4 py-2 rounded-lg font-medium transition-all duration-200 ${
                    scrolled || !isHomePage
                      ? 'text-gray-700 hover:text-purple-600 hover:bg-gray-100'
                      : 'text-white/90 hover:text-white hover:bg-white/10'
                  }`}
                >
                  Gerenciar Filmes
                </Link>
                <Link
                  to="/admin/series"
                  className={`px-4 py-2 rounded-lg font-medium transition-all duration-200 ${
                    scrolled || !isHomePage
                      ? 'text-gray-700 hover:text-purple-600 hover:bg-gray-100'
                      : 'text-white/90 hover:text-white hover:bg-white/10'
                  }`}
                >
                  Gerenciar Séries
                </Link>
              </>
            )}
          </nav>


          {/* Área Direita (Busca / Usuário / Login) */}
          <div className="hidden md:flex items-center space-x-4">
            <button
              onClick={() => setIsSearchOpen(true)}
              className={`p-2 rounded-lg transition-all duration-200 ${
                scrolled || !isHomePage
                  ? 'text-gray-700 hover:bg-gray-100'
                  : 'text-white/90 hover:bg-white/10'
              }`}
            >
              <Search className="h-5 w-5" />
            </button>


            {isAuthenticated ? (
              <div className="relative">
                <button
                  onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
                  className={`flex items-center space-x-2 px-4 py-2 rounded-lg transition-all duration-200 ${
                    scrolled || !isHomePage
                      ? 'text-gray-700 hover:bg-gray-100'
                      : 'text-white/90 hover:bg-white/10'
                  }`}
                >
                  <User className="h-5 w-5" />
                  <span className="font-medium">{user?.nome}</span>
                </button>


                <AnimatePresence>
                  {isUserMenuOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      transition={{ duration: 0.2 }}
                      className="absolute right-0 mt-2 w-56 bg-white rounded-xl shadow-xl border border-gray-100 py-2 overflow-hidden"
                    >
                      <div className="px-4 py-3 border-b border-gray-100 bg-gray-50">
                        <p className="text-sm font-semibold text-gray-900">{user?.nome}</p>
                        <p className="text-xs text-gray-500 mt-1">{user?.email}</p>
                        {isAdmin && (
                          <span className="inline-block mt-1 px-2 py-0.5 text-xs font-semibold text-purple-600 bg-purple-100 rounded">
                            Admin
                          </span>
                        )}
                      </div>
                      <button
                        onClick={handleLogout}
                        className="w-full text-left px-4 py-3 text-sm text-gray-700 hover:bg-gray-50 flex items-center space-x-2 transition-colors duration-200"
                      >
                        <LogOut className="h-4 w-4" />
                        <span>Sair</span>
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ) : (
              <Link
                to="/login"
                className={`px-6 py-2.5 rounded-lg font-semibold transition-all duration-200 ${
                  scrolled || !isHomePage
                    ? 'bg-purple-600 text-white hover:bg-purple-700'
                    : 'bg-white text-purple-600 hover:bg-gray-100'
                }`}
              >
                Login
              </Link>
            )}
          </div>


          {/* Menu Mobile */}
          <div className="md:hidden flex items-center gap-2">
            <button
              onClick={() => setIsSearchOpen(true)}
              className={`p-2 rounded-lg transition-colors duration-200 ${
                scrolled || !isHomePage
                  ? 'text-gray-700 hover:bg-gray-100'
                  : 'text-white hover:bg-white/10'
              }`}
            >
              <Search className="h-6 w-6" />
            </button>
            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className={`p-2 rounded-lg transition-colors duration-200 ${
                scrolled || !isHomePage
                  ? 'text-gray-700 hover:bg-gray-100'
                  : 'text-white hover:bg-white/10'
              }`}
            >
              {isMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>


        {/* Menu Mobile */}
        <AnimatePresence>
          {isMenuOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.3 }}
              className="md:hidden border-t border-gray-200/50 py-4 bg-white/95 backdrop-blur-md"
            >
              <nav className="flex flex-col space-y-2">
                {menuItems.map((item) => (
                  <Link
                    key={item.name}
                    to={item.path}
                    className="px-4 py-3 text-gray-700 hover:text-purple-600 hover:bg-gray-50 rounded-lg font-medium transition-colors duration-200"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    {item.name}
                  </Link>
                ))}


                {isAuthenticated && isAdmin && (
                  <>
                    <Link
                      to="/admin/usuarios"
                      className="px-4 py-3 text-gray-700 hover:text-purple-600 hover:bg-gray-50 rounded-lg font-medium"
                      onClick={() => setIsMenuOpen(false)}
                    >
                      Usuários
                    </Link>
                    <Link
                      to="/admin/filmes"
                      className="px-4 py-3 text-gray-700 hover:text-purple-600 hover:bg-gray-50 rounded-lg font-medium"
                      onClick={() => setIsMenuOpen(false)}
                    >
                      Gerenciar Filmes
                    </Link>
                    <Link
                      to="/admin/series"
                      className="px-4 py-3 text-gray-700 hover:text-purple-600 hover:bg-gray-50 rounded-lg font-medium"
                      onClick={() => setIsMenuOpen(false)}
                    >
                      Gerenciar Séries
                    </Link>
                  </>
                )}


                {isAuthenticated ? (
                  <button
                    onClick={handleLogout}
                    className="w-full text-left px-4 py-3 text-gray-700 hover:bg-gray-50 rounded-lg font-medium flex items-center space-x-2"
                  >
                    <LogOut className="h-4 w-4" />
                    <span>Sair</span>
                  </button>
                ) : (
                  <Link
                    to="/login"
                    className="mx-4 mt-4 px-6 py-2.5 bg-purple-600 text-white rounded-lg font-semibold text-center hover:bg-purple-700 transition-colors"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    Login
                  </Link>
                )}
              </nav>
            </motion.div>
          )}
        </AnimatePresence>
      </div>


      <SearchBar isOpen={isSearchOpen} onClose={() => setIsSearchOpen(false)} />
    </motion.header>
  );
};


export default Header;
