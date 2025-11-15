import React from 'react';
import './PriceTicker.css';

function PriceTicker({ marketType, selectedAsset, priceData }) {
  if (!priceData) {
    return (
      <div className="card price-ticker">
        <div className="card-title">Price Ticker</div>
        <div className="loading">Loading price data...</div>
      </div>
    );
  }

  const price = priceData.usd || priceData.usd_24h_change;
  const change24h = priceData.usd_24h_change || 0;
  const isPositive = change24h >= 0;

  const formatPrice = (value) => {
    if (value >= 1000) {
      return `$${value.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
    }
    return `$${value.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 6 })}`;
  };

  return (
    <div className="card price-ticker">
      <div className="card-title">Price Ticker</div>
      <div className="price-display">
        <div className="asset-name-large">
          {selectedAsset.charAt(0).toUpperCase() + selectedAsset.slice(1)}
        </div>
        <div className="price-value">{formatPrice(price)}</div>
        <div className={`price-change ${isPositive ? 'positive' : 'negative'}`}>
          <span className="change-icon">{isPositive ? '▲' : '▼'}</span>
          <span>{Math.abs(change24h).toFixed(2)}%</span>
          <span className="change-label">24h</span>
        </div>
      </div>
    </div>
  );
}

export default PriceTicker;





