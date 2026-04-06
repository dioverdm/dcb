import { Link } from 'react-router-dom';
import { FaFacebook, FaTwitter, FaDiscord } from 'react-icons/fa';

export default function Footer() {
  return (
    <footer style={{
      background: 'var(--bg-dark)',
      color: 'white',
      padding: '3rem 0 1rem',
      marginTop: '4rem'
    }}>
      <div className="container">
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
          gap: '2rem',
          marginBottom: '2rem'
        }}>
          <div>
            <h4 style={{ marginBottom: '1rem' }}>HabbUP</h4>
            <p style={{ color: 'var(--gray-400)' }}>
              El mejor hotel retro de Habbo en español. Únete a nuestra comunidad y vive
              experiencias únicas.
            </p>
          </div>
          
          <div>
            <h4 style={{ marginBottom: '1rem' }}>Enlaces</h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              <Link to="/pagina/reglas" style={{ color: 'var(--gray-400)' }}>Reglas</Link>
              <Link to="/pagina/terminos" style={{ color: 'var(--gray-400)' }}>Términos</Link>
              <Link to="/pagina/privacidad" style={{ color: 'var(--gray-400)' }}>Privacidad</Link>
              <Link to="/pagina/staff" style={{ color: 'var(--gray-400)' }}>Staff</Link>
            </div>
          </div>
          
          <div>
            <h4 style={{ marginBottom: '1rem' }}>Síguenos</h4>
            <div style={{ display: 'flex', gap: '1rem', fontSize: '1.5rem' }}>
              <a href="#" style={{ color: 'white' }}><FaFacebook /></a>
              <a href="#" style={{ color: 'white' }}><FaTwitter /></a>
              <a href="#" style={{ color: 'white' }}><FaDiscord /></a>
            </div>
          </div>
        </div>
        
        <div style={{
          textAlign: 'center',
          paddingTop: '2rem',
          borderTop: '1px solid var(--gray-700)',
          color: 'var(--gray-400)'
        }}>
          <p>© 2026 HabbUP. Todos los derechos reservados.</p>
        </div>
      </div>
    </footer>
  );
}
