import { useEffect, useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { publicAPI } from '../utils/api';

export default function Client() {
  const { authTicket } = useAuth();
  const [settings, setSettings] = useState(null);

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    try {
      const response = await publicAPI.getHotelSettings();
      if (response.success) {
        setSettings(response.data);
      }
    } catch (error) {
      console.error('Error loading settings:', error);
    }
  };

  if (!settings) {
    return <div className="spinner" style={{ margin: '4rem auto' }}></div>;
  }

  const clientUrl = settings.client_url || 'http://localhost:3000/client';

  return (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      width: '100%',
      height: '100%',
      background: 'black'
    }}>
      <iframe
        src={`${clientUrl}?sso=${authTicket}`}
        style={{
          width: '100%',
          height: '100%',
          border: 'none'
        }}
        title="HabbUP Client"
      />
    </div>
  );
}
