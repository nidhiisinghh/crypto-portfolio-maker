import React from 'react';
import './MarketSelector.css';

const CRYPTO_ASSETS = [
  { id: 'bitcoin', name: 'Bitcoin', symbol: 'BTC' },
  { id: 'ethereum', name: 'Ethereum', symbol: 'ETH' },
  { id: 'cardano', name: 'Cardano', symbol: 'ADA' },
  { id: 'solana', name: 'Solana', symbol: 'SOL' },
  { id: 'binancecoin', name: 'BNB', symbol: 'BNB' },
  { id: 'ripple', name: 'Ripple', symbol: 'XRP' },
  { id: 'polkadot', name: 'Polkadot', symbol: 'DOT' },
  { id: 'dogecoin', name: 'Dogecoin', symbol: 'DOGE' },
  { id: 'avalanche-2', name: 'Avalanche', symbol: 'AVAX' },
  { id: 'chainlink', name: 'Chainlink', symbol: 'LINK' }
];

const STOCK_ASSETS = [
  { id: 'AAPL', name: 'Apple Inc.', symbol: 'AAPL' },
  { id: 'GOOGL', name: 'Alphabet Inc.', symbol: 'GOOGL' },
  { id: 'MSFT', name: 'Microsoft', symbol: 'MSFT' },
  { id: 'AMZN', name: 'Amazon', symbol: 'AMZN' },
  { id: 'TSLA', name: 'Tesla', symbol: 'TSLA' },
  { id: 'META', name: 'Meta', symbol: 'META' },
  { id: 'NVDA', name: 'NVIDIA', symbol: 'NVDA' },
  { id: 'JPM', name: 'JPMorgan Chase', symbol: 'JPM' },
  { id: 'V', name: 'Visa', symbol: 'V' },
  { id: 'JNJ', name: 'Johnson & Johnson', symbol: 'JNJ' }
];

function MarketSelector({ marketType, setMarketType, selectedAsset, setSelectedAsset }) {
  const assets = marketType === 'crypto' ? CRYPTO_ASSETS : STOCK_ASSETS;

  const handleMarketTypeChange = (newMarketType) => {
    setMarketType(newMarketType);
    // Set default asset for the new market type
    if (newMarketType === 'crypto') {
      setSelectedAsset('bitcoin');
    } else {
      setSelectedAsset('AAPL');
    }
  };

  const handleAssetSelect = (assetId) => {
    setSelectedAsset(assetId);
  };

  return (
    <div className="card market-selector">
      <div className="card-title">Market Selector</div>
      
      <div className="market-type-buttons">
        <button
          type="button"
          className={`market-type-btn ${marketType === 'crypto' ? 'active' : ''}`}
          onClick={() => handleMarketTypeChange('crypto')}
          aria-pressed={marketType === 'crypto'}
        >
          🪙 Cryptocurrency
        </button>
        <button
          type="button"
          className={`market-type-btn ${marketType === 'stock' ? 'active' : ''}`}
          onClick={() => handleMarketTypeChange('stock')}
          aria-pressed={marketType === 'stock'}
        >
          📊 Stock Market
        </button>
      </div>

      <div className="asset-grid">
        {assets.map((asset) => (
          <button
            key={asset.id}
            type="button"
            className={`asset-btn ${selectedAsset === asset.id ? 'active' : ''}`}
            onClick={() => handleAssetSelect(asset.id)}
            aria-pressed={selectedAsset === asset.id}
          >
            <div className="asset-name">{asset.name}</div>
            <div className="asset-symbol">{asset.symbol}</div>
          </button>
        ))}
      </div>
    </div>
  );
}

export default MarketSelector;



