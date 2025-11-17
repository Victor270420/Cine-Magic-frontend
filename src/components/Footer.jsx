// Footer.jsx
import { Link } from 'react-router-dom';
import { Mail, MapPin, Facebook, Instagram, Twitter, Youtube } from 'lucide-react';

const Footer = () => {
  const currentYear = new Date().getFullYear();

  const footerLinks = {
    navegacao: [
      { name: 'Home', href: '/' },
      { name: 'Filmes', href: '/filmes' },
      { name: 'Séries', href: '/series' },
    ],
    sobre: [
      { name: 'Sobre Nós', href: '/sobre' },
      { name: 'Contato', href: '/contato' },
      { name: 'Política de Privacidade', href: '/privacidade' },
      { name: 'Termos de Uso', href: '/termos' },
    ],
  };

  const socialLinks = [
    { name: 'Facebook', icon: Facebook, href: 'https://facebook.com' },
    { name: 'Instagram', icon: Instagram, href: 'https://instagram.com' },
    { name: 'Twitter', icon: Twitter, href: 'https://twitter.com' },
    { name: 'YouTube', icon: Youtube, href: 'https://youtube.com' },
  ];

  return (
    <footer className="bg-gray-900 text-white">
      <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-10 py-12">
        {/* LOGO CENTRALIZADA */}
        <div className="flex flex-col items-center text-center mb-12">
          <Link to="/" className="flex justify-center">
            <img
              src="/Captura de tela 2025-11-10 131137.png"
              alt="Logo do site"
              className="h-40 md:h-52 w-auto object-contain"
            />
          </Link>
        </div>

        {/* CONTEÚDO INFERIOR */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-10 text-center md:text-left">
          {/* Navegação */}
          <div>
            <h3 className="text-lg font-semibold mb-3">Navegação</h3>
            <ul className="space-y-2">
              {footerLinks.navegacao.map((link) => (
                <li key={link.name}>
                  <Link
                    to={link.href}
                    className="text-gray-300 hover:text-white"
                  >
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Sobre */}
          <div>
            <h3 className="text-lg font-semibold mb-3">Sobre</h3>
            <ul className="space-y-2">
              {footerLinks.sobre.map((link) => (
                <li key={link.name}>
                  <Link
                    to={link.href}
                    className="text-gray-300 hover:text-white"
                  >
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contato */}
          <div>
            <h3 className="text-lg font-semibold mb-3">Contato</h3>
            <div className="space-y-3">
              <div className="flex items-center justify-center md:justify-start space-x-2">
                <Mail className="h-5 w-5 text-purple-400" />
                <span className="text-gray-300">contato@lumiere.com</span>
              </div>
              <div className="flex items-start justify-center md:justify-start space-x-2">
                <MapPin className="h-5 w-5 text-purple-400 mt-1" />
                <span className="text-gray-300">
                  São Paulo - SP<br />
                  Brasil
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* REDES SOCIAIS */}
        <div className="flex justify-center space-x-4 mt-10">
          {socialLinks.map((social) => {
            const Icon = social.icon;
            return (
              <a
                key={social.name}
                href={social.href}
                target="_blank"
                rel="noopener noreferrer"
                className="bg-gray-800 hover:bg-purple-600 p-3 rounded-full"
              >
                <Icon className="h-5 w-5" />
              </a>
            );
          })}
        </div>

        {/* LINHA FINAL */}
        <div className="border-t border-gray-800 mt-10 pt-6 text-center md:text-left">
          <div className="flex flex-col md:flex-row justify-between items-center">
            <p className="text-gray-400 text-sm">
              © {currentYear} Lumiére. Todos os direitos reservados.
            </p>
            <div className="flex space-x-6 mt-4 md:mt-0">
              <Link
                to="/privacidade"
                className="text-gray-400 hover:text-white text-sm"
              >
                Política de Privacidade
              </Link>
              <Link
                to="/termos"
                className="text-gray-400 hover:text-white text-sm"
              >
                Termos de Uso
              </Link>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
