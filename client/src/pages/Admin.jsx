import { Routes, Route, Link } from 'react-router-dom';
import { FaHome, FaUsers, FaNewspaper, FaCog, FaBan, FaChartBar } from 'react-icons/fa';

function AdminDashboard() {
  return (
    <div>
      <h2>Panel de Administración</h2>
      <p>Bienvenido al panel de administración de HabbUP.</p>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '1.5rem', marginTop: '2rem' }}>
        <Link to="/admin/users" className="card" style={{ textDecoration: 'none', padding: '2rem', textAlign: 'center' }}>
          <FaUsers style={{ fontSize: '3rem', color: 'var(--habbo-blue)', marginBottom: '1rem' }} />
          <h3>Usuarios</h3>
        </Link>
        <Link to="/admin/articles" className="card" style={{ textDecoration: 'none', padding: '2rem', textAlign: 'center' }}>
          <FaNewspaper style={{ fontSize: '3rem', color: 'var(--habbo-green)', marginBottom: '1rem' }} />
          <h3>Artículos</h3>
        </Link>
        <Link to="/admin/settings" className="card" style={{ textDecoration: 'none', padding: '2rem', textAlign: 'center' }}>
          <FaCog style={{ fontSize: '3rem', color: 'var(--habbo-orange)', marginBottom: '1rem' }} />
          <h3>Configuración</h3>
        </Link>
      </div>
    </div>
  );
}

export default function Admin() {
  return (
    <div className="container" style={{ paddingTop: '2rem' }}>
      <div style={{ display: 'grid', gridTemplateColumns: '250px 1fr', gap: '2rem' }}>
        <aside className="card" style={{ height: 'fit-content' }}>
          <div className="card-header">
            <h3 style={{ margin: 0 }}>Administración</h3>
          </div>
          <nav style={{ padding: '1rem' }}>
            <Link to="/admin" className="nav-link" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.75rem', marginBottom: '0.5rem', color: 'var(--text-primary)' }}>
              <FaHome /> Dashboard
            </Link>
            <Link to="/admin/users" className="nav-link" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.75rem', marginBottom: '0.5rem', color: 'var(--text-primary)' }}>
              <FaUsers /> Usuarios
            </Link>
            <Link to="/admin/articles" className="nav-link" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.75rem', marginBottom: '0.5rem', color: 'var(--text-primary)' }}>
              <FaNewspaper /> Artículos
            </Link>
            <Link to="/admin/settings" className="nav-link" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.75rem', marginBottom: '0.5rem', color: 'var(--text-primary)' }}>
              <FaCog /> Configuración
            </Link>
          </nav>
        </aside>

        <main>
          <Routes>
            <Route index element={<AdminDashboard />} />
            <Route path="users" element={<div><h2>Gestión de Usuarios</h2><p>Funcionalidad en desarrollo</p></div>} />
            <Route path="articles" element={<div><h2>Gestión de Artículos</h2><p>Funcionalidad en desarrollo</p></div>} />
            <Route path="settings" element={<div><h2>Configuración del Hotel</h2><p>Funcionalidad en desarrollo</p></div>} />
          </Routes>
        </main>
      </div>
    </div>
  );
}
