import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import Header from './components/Header';
import Footer from './components/Footer';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import News from './pages/News';
import Article from './pages/Article';
import Community from './pages/Community';
import Profile from './pages/Profile';
import Settings from './pages/Settings';
import Client from './pages/Client';
import Admin from './pages/Admin';
import Page from './pages/Page';
import ProtectedRoute from './components/ProtectedRoute';
import './styles/global.css';

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <div className="app">
          <Header />
          <main className="main-content">
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/noticias" element={<News />} />
              <Route path="/noticias/:slug" element={<Article />} />
              <Route path="/comunidad" element={<Community />} />
              <Route path="/pagina/:slug" element={<Page />} />
              
              <Route path="/perfil" element={
                <ProtectedRoute><Profile /></ProtectedRoute>
              } />
              <Route path="/configuracion" element={
                <ProtectedRoute><Settings /></ProtectedRoute>
              } />
              <Route path="/client" element={
                <ProtectedRoute><Client /></ProtectedRoute>
              } />
              <Route path="/admin/*" element={
                <ProtectedRoute requireAdmin><Admin /></ProtectedRoute>
              } />
            </Routes>
          </main>
          <Footer />
        </div>
      </BrowserRouter>
    </AuthProvider>
  );
}
