import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { articlesAPI, publicAPI } from '../utils/api';
import { FaUsers, FaNewspaper, FaTrophy } from 'react-icons/fa';

export default function Home() {
  const [articles, setArticles] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [articlesRes, statsRes] = await Promise.all([
        articlesAPI.getAll({ limit: 3, featured: '1' }),
        publicAPI.getStats()
      ]);
      
      if (articlesRes.success) setArticles(articlesRes.data.articles);
      if (statsRes.success) setStats(statsRes.data);
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-home">
      <section className="hero" style={{
        background: 'linear-gradient(135deg, var(--habbo-blue) 0%, var(--habbo-purple) 100%)',
        padding: '4rem 0',
        color: 'white',
        textAlign: 'center'
      }}>
        <div className="container">
          <h1 style={{ fontSize: '3rem', marginBottom: '1rem' }}>Bienvenido a HabbUP</h1>
          <p style={{ fontSize: '1.25rem', marginBottom: '2rem', opacity: 0.9 }}>
            El mejor hotel retro de Habbo en español
          </p>
          <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
            <Link to="/register" className="btn btn-lg" style={{ background: 'white', color: 'var(--habbo-blue)' }}>
              Registrarse Gratis
            </Link>
            <Link to="/noticias" className="btn btn-lg btn-outline" style={{ borderColor: 'white', color: 'white' }}>
              Ver Noticias
            </Link>
          </div>
        </div>
      </section>

      <div className="container" style={{ marginTop: '-3rem' }}>
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
          gap: '1.5rem',
          marginBottom: '3rem'
        }}>
          <div className="card" style={{ textAlign: 'center', padding: '2rem' }}>
            <FaUsers style={{ fontSize: '3rem', color: 'var(--habbo-blue)', marginBottom: '1rem' }} />
            <h3>{stats?.usersOnline || 0}</h3>
            <p style={{ color: 'var(--text-secondary)' }}>Usuarios Online</p>
          </div>
          
          <div className="card" style={{ textAlign: 'center', padding: '2rem' }}>
            <FaNewspaper style={{ fontSize: '3rem', color: 'var(--habbo-green)', marginBottom: '1rem' }} />
            <h3>{stats?.totalUsers || 0}</h3>
            <p style={{ color: 'var(--text-secondary)' }}>Usuarios Registrados</p>
          </div>
          
          <div className="card" style={{ textAlign: 'center', padding: '2rem' }}>
            <FaTrophy style={{ fontSize: '3rem', color: 'var(--habbo-orange)', marginBottom: '1rem' }} />
            <h3>100%</h3>
            <p style={{ color: 'var(--text-secondary)' }}>Diversión Garantizada</p>
          </div>
        </div>

        <section>
          <h2 className="mb-3">Últimas Noticias</h2>
          {loading ? (
            <div className="spinner" style={{ margin: '2rem auto' }}></div>
          ) : (
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
              gap: '1.5rem'
            }}>
              {articles.map(article => (
                <Link to={`/noticias/${article.slug}`} key={article.id} className="card" style={{ textDecoration: 'none' }}>
                  {article.image && (
                    <img src={article.image} alt={article.title} style={{
                      width: '100%',
                      height: '200px',
                      objectFit: 'cover'
                    }} />
                  )}
                  <div className="card-body">
                    <h3 style={{ fontSize: '1.25rem', marginBottom: '0.5rem' }}>{article.title}</h3>
                    <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>
                      {article.description}
                    </p>
                    <div style={{ marginTop: '1rem', fontSize: '0.875rem', color: 'var(--text-light)' }}>
                      Por {article.author_name} • {new Date(article.published_at).toLocaleDateString('es-ES')}
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
          
          <div style={{ textAlign: 'center', marginTop: '2rem' }}>
            <Link to="/noticias" className="btn btn-primary">Ver Todas las Noticias</Link>
          </div>
        </section>
      </div>
    </div>
  );
}
