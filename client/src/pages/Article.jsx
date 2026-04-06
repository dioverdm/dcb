import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { articlesAPI } from '../utils/api';

export default function Article() {
  const { slug } = useParams();
  const [article, setArticle] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadArticle();
  }, [slug]);

  const loadArticle = async () => {
    try {
      const response = await articlesAPI.getBySlug(slug);
      if (response.success) {
        setArticle(response.data);
      }
    } catch (error) {
      console.error('Error loading article:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="spinner" style={{ margin: '4rem auto' }}></div>;
  }

  if (!article) {
    return (
      <div className="container" style={{ paddingTop: '2rem', textAlign: 'center' }}>
        <h2>Artículo no encontrado</h2>
      </div>
    );
  }

  return (
    <div className="container" style={{ maxWidth: '800px', paddingTop: '2rem' }}>
      <article className="card">
        {article.image && (
          <img src={article.image} alt={article.title} style={{
            width: '100%',
            maxHeight: '400px',
            objectFit: 'cover'
          }} />
        )}
        
        <div className="card-body">
          <h1 style={{ marginBottom: '1rem' }}>{article.title}</h1>
          
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '1rem',
            paddingBottom: '1rem',
            marginBottom: '1.5rem',
            borderBottom: '1px solid var(--border-color)'
          }}>
            <div>
              <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', margin: 0 }}>
                Por <strong>{article.author_name}</strong>
              </p>
              <p style={{ fontSize: '0.875rem', color: 'var(--text-light)', margin: 0 }}>
                {new Date(article.published_at).toLocaleDateString('es-ES', {
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric'
                })}
              </p>
            </div>
          </div>

          <div 
            className="article-content" 
            dangerouslySetInnerHTML={{ __html: article.content }}
            style={{ lineHeight: '1.8' }}
          />
        </div>
      </article>
    </div>
  );
}
