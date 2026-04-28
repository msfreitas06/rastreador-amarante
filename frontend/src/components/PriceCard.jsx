import React from 'react';

function PriceCard({ rank, checkIn, checkOut, price, roomType, guests = "2 Adultos", boardType = "All Inclusive", bookingUrl }) {
  // Format dates: yyyy-MM-dd to DD/MM/YYYY
  const formatDate = (dateStr) => {
    if (!dateStr) return '';
    const [year, month, day] = dateStr.split('-');
    return `${day}/${month}/${year}`;
  };

  const formattedPrice = price.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

  const handleBooking = () => {
    if (bookingUrl) {
      window.open(bookingUrl, '_blank');
    } else {
      window.open(`https://reservas.amarantehoteis.com.br/`, '_blank');
    }
  };

  return (
    <div className="price-card">
      <div className="card-header">
        <span className={`rank-badge ${rank === 1 ? 'rank-1' : ''}`}>
          {rank === 1 ? 'Melhor Opção' : `${rank}ª Opção`}
        </span>
        <div className="dates">
          <span>{formatDate(checkIn)}</span>
          <span className="date-separator">→</span>
          <span>{formatDate(checkOut)}</span>
        </div>
      </div>
      
      <div className="price-container">
        <span className="price-label">Total por Quarto (5 Noites)</span>
        <div className="price-value">
          <span className="currency">R$</span>
          {formattedPrice}
        </div>
      </div>

      <div className="room-details">
        <div className="detail-item">
          <span className="detail-icon">🛏️</span> {roomType}
        </div>
        <div className="detail-item">
          <span className="detail-icon">👥</span> {guests}
        </div>
        <div className="detail-item">
          <span className="detail-icon">🍽️</span> {boardType}
        </div>
      </div>

      <button className="book-btn" onClick={handleBooking}>
        Ver no Site
      </button>
    </div>
  );
}

export default PriceCard;
