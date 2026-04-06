import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { pagesAPI } from '../utils/api';

export default function Page() {
  const { slug } = useParams();
  const [page, setPage] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadPage();
  }, [slug]);

  const loadPage = async () => {
    try {
      const response = await pagesAPI.getBySlug(slug);
      if (response.success) {
        setPage(response.data);
      }
    } catch (error) {
      console.error('Error loading page:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="spinner" style={{ margin: '4rem auto' }}></div>;
  }

  if (!page) {
    return (
      <div className="container" style={{ paddingTop: '2rem', textAlign: 'center' }}>
        <h2>Página no encontrada</h2>
      </div>
    );
  }

  return (
    <div className="container" style={{ maxWidth: '900px', paddingTop: '2rem' }}>
      <article className="card">
        <div className="card-body">
          <h1 style={{ marginBottom: '2rem' }}>{page.title}</h1>
          <div
            className="page-content"
            dangerouslySetInnerHTML={{ __html: page.content }}
            style={{ lineHeight: '1.8' }}
          />
        </div>
      </article>
    </div>
  );
}
