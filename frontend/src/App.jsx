import React, { useState, useEffect } from 'react';
import PriceCard from './components/PriceCard';
import './index.css';

const HOTELS = {
  '9098': 'Salinas Maragogi',
  '9694': 'Salinas Maceió',
  '8259': 'Japaratinga Lounge Resort'
};

function App() {
  const [data, setData] = useState({});
  const [selectedHotel, setSelectedHotel] = useState('9098');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:3001';
        const response = await fetch(`${apiUrl}/api/best-dates`);
        if (!response.ok) throw new Error('Failed to fetch data');
        const result = await response.json();
        setData(result);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
    // Refresh data every minute
    const interval = setInterval(fetchData, 60000);
    return () => clearInterval(interval);
  }, []);

  const formatDate = (dateStr) => {
    if (!dateStr) return 'Aguardando varredura inicial do robô...';
    return new Date(dateStr).toLocaleString('pt-BR');
  };

  const hotelData = data[selectedHotel] || { bestDates: [], lastUpdate: null };

  return (
    <div className="dashboard-container">
      <header className="header">
        <div className="header-content">
          <h1>{HOTELS[selectedHotel]}</h1>
          <p>Rastreador de Ofertas • Rede Amarante</p>
          
          <select 
            className="hotel-selector" 
            value={selectedHotel} 
            onChange={(e) => setSelectedHotel(e.target.value)}
          >
            {Object.entries(HOTELS).map(([id, name]) => (
              <option key={id} value={id}>{name}</option>
            ))}
          </select>
        </div>
      </header>

      {error && (
        <div className="error-message">
          Erro ao carregar dados: Verifique se o backend está rodando na porta 3001.
        </div>
      )}

      <div className="cards-grid">
        {loading ? (
          // Skeletons
          Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="skeleton skeleton-card"></div>
          ))
        ) : hotelData.bestDates.length === 0 ? (
          <div className="empty-state">
            <p>Buscando os primeiros preços para <strong>{HOTELS[selectedHotel]}</strong>...</p>
            <p>O robô está trabalhando nos bastidores. Volte em alguns segundos.</p>
          </div>
        ) : (
          hotelData.bestDates.map((item, index) => (
            <PriceCard 
              key={`${item.checkIn}-${item.checkOut}`}
              rank={index + 1}
              checkIn={item.checkIn}
              checkOut={item.checkOut}
              price={item.price}
              roomType={item.roomType}
              bookingUrl={item.bookingUrl}
            />
          ))
        )}
      </div>

      {!loading && !error && (
        <div className="last-update">
          <span className="status-dot"></span>
          Última compilação: {formatDate(hotelData.lastUpdate)}
        </div>
      )}
    </div>
  );
}

export default App;
