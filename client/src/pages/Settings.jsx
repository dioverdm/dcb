import { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { userAPI } from '../utils/api';

export default function Settings() {
  const { user, updateUser } = useAuth();
  const [motto, setMotto] = useState(user.motto);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [message, setMessage] = useState({ type: '', text: '' });
  const [loading, setLoading] = useState(false);

  const handleUpdateMotto = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage({ type: '', text: '' });

    try {
      const response = await userAPI.updateProfile({ motto });
      if (response.success) {
        updateUser({ motto });
        setMessage({ type: 'success', text: 'Motto actualizado exitosamente' });
      }
    } catch (error) {
      setMessage({ type: 'error', text: error.message || 'Error al actualizar motto' });
    } finally {
      setLoading(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setMessage({ type: '', text: '' });

    if (newPassword !== confirmPassword) {
      setMessage({ type: 'error', text: 'Las contraseñas no coinciden' });
      return;
    }

    setLoading(true);

    try {
      const response = await userAPI.changePassword({ currentPassword, newPassword });
      if (response.success) {
        setMessage({ type: 'success', text: 'Contraseña cambiada exitosamente' });
        setCurrentPassword('');
        setNewPassword('');
        setConfirmPassword('');
      }
    } catch (error) {
      setMessage({ type: 'error', text: error.message || 'Error al cambiar contraseña' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container" style={{ maxWidth: '800px', paddingTop: '2rem' }}>
      <h1 className="mb-4">Configuración</h1>

      {message.text && (
        <div className={`alert alert-${message.type === 'success' ? 'success' : 'danger'}`}>
          {message.text}
        </div>
      )}

      <div className="card mb-3">
        <div className="card-header">
          <h3 style={{ margin: 0 }}>Actualizar Motto</h3>
        </div>
        <div className="card-body">
          <form onSubmit={handleUpdateMotto}>
            <div className="form-group">
              <label className="form-label">Motto</label>
              <input
                type="text"
                className="form-control"
                value={motto}
                onChange={(e) => setMotto(e.target.value)}
                maxLength={100}
              />
              <small style={{ color: 'var(--text-secondary)' }}>
                {motto.length}/100 caracteres
              </small>
            </div>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? 'Guardando...' : 'Guardar Motto'}
            </button>
          </form>
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <h3 style={{ margin: 0 }}>Cambiar Contraseña</h3>
        </div>
        <div className="card-body">
          <form onSubmit={handleChangePassword}>
            <div className="form-group">
              <label className="form-label">Contraseña Actual</label>
              <input
                type="password"
                className="form-control"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Nueva Contraseña</label>
              <input
                type="password"
                className="form-control"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                required
                minLength={6}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Confirmar Nueva Contraseña</label>
              <input
                type="password"
                className="form-control"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
                minLength={6}
              />
            </div>

            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? 'Cambiando...' : 'Cambiar Contraseña'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
