import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { FaHome, FaNewspaper, FaUser, FaCog, FaSignOutAlt, FaBars, FaTimes, FaUserShield } from 'react-icons/fa';
import '../styles/Header.css';

export default function Header() {
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    setMenuOpen(false);
  };

  const handleEnterHotel = () => {
    if (isAuthenticated) {
      navigate('/client');
    } else {
      navigate('/login');
    }
  };

  return (
    <header className="header">
      <div className="container">
        <div className="header-content">
          <Link to="/" className="logo">
            <img src="/assets/images/logo.png" alt="HabbUP" />
            <span>HabbUP</span>
          </Link>

          <nav className={`nav ${menuOpen ? 'nav-open' : ''}`}>
            <Link to="/" className="nav-link" onClick={() => setMenuOpen(false)}>
              <FaHome /> Inicio
            </Link>
            <Link to="/noticias" className="nav-link" onClick={() => setMenuOpen(false)}>
              <FaNewspaper /> Noticias
            </Link>
            <Link to="/comunidad" className="nav-link" onClick={() => setMenuOpen(false)}>
              <FaUser /> Comunidad
            </Link>
            
            {isAuthenticated ? (
              <>
                <Link to="/perfil" className="nav-link" onClick={() => setMenuOpen(false)}>
                  <FaUser /> Mi Perfil
                </Link>
                {isAdmin && (
                  <Link to="/admin" className="nav-link nav-link-admin" onClick={() => setMenuOpen(false)}>
                    <FaUserShield /> Admin
                  </Link>
                )}
                <Link to="/configuracion" className="nav-link" onClick={() => setMenuOpen(false)}>
                  <FaCog /> Configuración
                </Link>
                <button className="nav-link nav-link-logout" onClick={handleLogout}>
                  <FaSignOutAlt /> Salir
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="nav-link" onClick={() => setMenuOpen(false)}>
                  Iniciar Sesión
                </Link>
                <Link to="/register" className="nav-link" onClick={() => setMenuOpen(false)}>
                  Registrarse
                </Link>
              </>
            )}
          </nav>

          <div className="header-actions">
            <button className="btn btn-primary" onClick={handleEnterHotel}>
              {isAuthenticated ? 'Entrar al Hotel' : 'Jugar Ahora'}
            </button>
            
            <button 
              className="menu-toggle" 
              onClick={() => setMenuOpen(!menuOpen)}
              aria-label="Toggle menu"
            >
              {menuOpen ? <FaTimes /> : <FaBars />}
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
