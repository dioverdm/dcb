import { useEffect, useState } from 'react';
import { publicAPI } from '../utils/api';
import { FaTrophy, FaGem, FaStar } from 'react-icons/fa';

export default function Community() {
  const [topCredits, setTopCredits] = useState([]);
  const [topDiamonds, setTopDiamonds] = useState([]);
  const [staff, setStaff] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [creditsRes, diamondsRes, staffRes] = await Promise.all([
        publicAPI.getTopCredits(10),
        publicAPI.getTopDiamonds(10),
        publicAPI.getStaff()
      ]);

      if (creditsRes.success) setTopCredits(creditsRes.data);
      if (diamondsRes.success) setTopDiamonds(diamondsRes.data);
      if (staffRes.success) setStaff(staffRes.data);
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const RankingCard = ({ title, data, icon, valueKey, valueLabel }) => (
    <div className="card">
      <div className="card-header">
        <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', margin: 0 }}>
          {icon} {title}
        </h3>
      </div>
      <div className="card-body" style={{ padding: 0 }}>
        {data.map((user, index) => (
          <div key={user.id} style={{
            display: 'flex',
            alignItems: 'center',
            gap: '1rem',
            padding: '1rem',
            borderBottom: index < data.length - 1 ? '1px solid var(--border-color)' : 'none'
          }}>
            <div style={{
              width: '30px',
              height: '30px',
              borderRadius: '50%',
              background: index === 0 ? 'var(--habbo-yellow)' : index === 1 ? 'var(--gray-400)' : 'var(--habbo-orange)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontWeight: 'bold',
              color: 'white'
            }}>
              {index + 1}
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ fontWeight: '600' }}>{user.username}</div>
              <div style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
                {user.rank_name}
              </div>
            </div>
            <div style={{ fontWeight: 'bold', color: 'var(--habbo-blue)' }}>
              {user[valueKey]?.toLocaleString()} {valueLabel}
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  if (loading) {
    return <div className="spinner" style={{ margin: '4rem auto' }}></div>;
  }

  return (
    <div className="container" style={{ paddingTop: '2rem' }}>
      <h1 className="mb-4">Comunidad</h1>

      <section className="mb-5">
        <h2 className="mb-3">Staff del Hotel</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))', gap: '1.5rem' }}>
          {Object.entries(staff).sort((a, b) => b[0] - a[0]).map(([level, group]) => (
            <div key={level} className="card">
              <div className="card-header" style={{ background: 'var(--habbo-blue)', color: 'white' }}>
                <h4 style={{ margin: 0 }}>{group.rankName}</h4>
              </div>
              <div className="card-body">
                {group.members.map(member => (
                  <div key={member.id} style={{ marginBottom: '0.75rem' }}>
                    <div style={{ fontWeight: '600' }}>{member.username}</div>
                    <div style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
                      {member.motto}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      <section>
        <h2 className="mb-3">Rankings</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: '1.5rem' }}>
          <RankingCard
            title="Top Créditos"
            data={topCredits}
            icon={<FaTrophy style={{ color: 'var(--habbo-yellow)' }} />}
            valueKey="credits"
            valueLabel="créditos"
          />
          <RankingCard
            title="Top Diamantes"
            data={topDiamonds}
            icon={<FaGem style={{ color: 'var(--habbo-blue)' }} />}
            valueKey="diamonds"
            valueLabel="diamantes"
          />
        </div>
      </section>
    </div>
  );
}
