import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { articlesAPI } from '../utils/api';

export default function News() {
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadArticles();
  }, []);

  const loadArticles = async () => {
    try {
      const response = await articlesAPI.getAll({ limit: 20 });
      if (response.success) {
        setArticles(response.data.articles);
      }
    } catch (error) {
      console.error('Error loading articles:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container" style={{ paddingTop: '2rem' }}>
      <h1 className="mb-4">Noticias</h1>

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
                <div style={{ marginTop: '1rem', display: 'flex', justifyContent: 'space-between', fontSize: '0.875rem', color: 'var(--text-light)' }}>
                  <span>Por {article.author_name}</span>
                  <span>{new Date(article.published_at).toLocaleDateString('es-ES')}</span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
