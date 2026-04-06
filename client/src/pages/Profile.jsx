import { useAuth } from '../contexts/AuthContext';
import { FaCoins, FaGem, FaCrown } from 'react-icons/fa';

export default function Profile() {
  const { user } = useAuth();

  return (
    <div className="container" style={{ paddingTop: '2rem' }}>
      <div className="card">
        <div className="card-body">
          <div style={{ display: 'grid', gridTemplateColumns: '200px 1fr', gap: '2rem' }}>
            <div style={{ textAlign: 'center' }}>
              <img
                src={`https://www.habbo.com/habbo-imaging/avatarimage?figure=${user.look}&size=l&direction=2&head_direction=3`}
                alt={user.username}
                className="habbo-avatar"
                style={{ width: '100%', imageRendering: 'pixelated' }}
              />
            </div>

            <div>
              <h1>{user.username}</h1>
              <p style={{ fontSize: '1.125rem', color: 'var(--text-secondary)', marginBottom: '1.5rem' }}>
                {user.motto}
              </p>

              <div style={{ display: 'flex', gap: '1rem', marginBottom: '1.5rem' }}>
                <span className="badge badge-primary">{user.rankName}</span>
                {user.vip && <span className="badge badge-warning">VIP</span>}
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1rem' }}>
                <div className="card" style={{ padding: '1rem', textAlign: 'center' }}>
                  <FaCoins style={{ fontSize: '2rem', color: 'var(--habbo-yellow)', marginBottom: '0.5rem' }} />
                  <div style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>{user.credits}</div>
                  <div style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>Créditos</div>
                </div>

                <div className="card" style={{ padding: '1rem', textAlign: 'center' }}>
                  <FaGem style={{ fontSize: '2rem', color: 'var(--habbo-blue)', marginBottom: '0.5rem' }} />
                  <div style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>{user.pixels}</div>
                  <div style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>Duckets</div>
                </div>

                <div className="card" style={{ padding: '1rem', textAlign: 'center' }}>
                  <FaCrown style={{ fontSize: '2rem', color: 'var(--habbo-purple)', marginBottom: '0.5rem' }} />
                  <div style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>{user.points}</div>
                  <div style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>Diamantes</div>
                </div>
              </div>

              <div style={{ marginTop: '1.5rem' }}>
                <h3>Información de la cuenta</h3>
                <div style={{ display: 'grid', gap: '0.5rem', marginTop: '1rem' }}>
                  <div><strong>Email:</strong> {user.email}</div>
                  <div><strong>Rango:</strong> {user.rankName}</div>
                  <div><strong>Respeto:</strong> {user.respect}</div>
                  <div><strong>Puntos de logros:</strong> {user.achievement_score}</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
