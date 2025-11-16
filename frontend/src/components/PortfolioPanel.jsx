import React, { useState, useEffect, useCallback } from 'react';
import { collection, addDoc, deleteDoc, doc, onSnapshot, query, orderBy } from 'firebase/firestore';
import { db } from '../firebase.jsx';
import axios from 'axios';
import './PortfolioPanel.css';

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

function PortfolioPanel({ currentProfile, currentProfileName, marketType, selectedAsset, priceData }) {
  const [portfolio, setPortfolio] = useState([]);
  const [loading, setLoading] = useState(false);
  const [updatingValues, setUpdatingValues] = useState(false);
  const [addForm, setAddForm] = useState({ marketType: 'crypto', asset: '', quantity: '', purchasePrice: '' });
  const [totalValue, setTotalValue] = useState(0);
  const [totalCost, setTotalCost] = useState(0);
  const [totalGain, setTotalGain] = useState(0);
  const [portfolioPrices, setPortfolioPrices] = useState({});
  const [firebaseError, setFirebaseError] = useState(null);
  const [successMessage, setSuccessMessage] = useState(null);
  const [availableAssets, setAvailableAssets] = useState(CRYPTO_ASSETS);
  const [assetPrice, setAssetPrice] = useState(null);
  const [formError, setFormError] = useState(null);

  // Update available assets when marketType changes
  useEffect(() => {
    const assets = addForm.marketType === 'crypto' ? CRYPTO_ASSETS : STOCK_ASSETS;
    setAvailableAssets(assets);
    setAddForm(prev => ({ ...prev, asset: '' }));
    setAssetPrice(null);
  }, [addForm.marketType]);

  // Fetch asset price when asset changes
  useEffect(() => {
    if (addForm.asset) {
      fetchAssetPriceForForm();
    }
  }, [addForm.asset, addForm.marketType]);

  const fetchAssetPriceForForm = async () => {
    if (!addForm.asset) return;

    try {
      const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5001';
      
      if (addForm.marketType === 'crypto') {
        const response = await axios.get(`${API_URL}/api/crypto?ids=${addForm.asset}`);
        if (response.data && response.data[addForm.asset]) {
          setAssetPrice(response.data[addForm.asset].usd);
        }
      } else {
        const response = await axios.get(`${API_URL}/api/stock?symbol=${addForm.asset}`);
        if (response.data && response.data['Global Quote']) {
          setAssetPrice(parseFloat(response.data['Global Quote']['05. price']));
        }
      }
    } catch (error) {
      console.error('Error fetching asset price:', error);
      setAssetPrice(null);
    }
  };

  // Real-time listener for portfolio changes
  useEffect(() => {
    if (!db) {
      setFirebaseError('Firebase is not configured. Please check your .env file.');
      return;
    }

    if (!currentProfile) {
      setPortfolio([]);
      setTotalValue(0);
      setTotalCost(0);
      setTotalGain(0);
      return;
    }

    try {
      const q = query(
        collection(db, 'portfolio'), 
        orderBy('addedAt', 'desc')
      );
      const unsubscribe = onSnapshot(
        q,
        (querySnapshot) => {
          const portfolioData = [];
          querySnapshot.forEach((doc) => {
            const data = doc.data();
            if (!data.profileId || data.profileId === currentProfile) {
              portfolioData.push({ id: doc.id, ...data });
            }
          });
          setPortfolio(portfolioData);
          setFirebaseError(null);
        },
        (error) => {
          console.error('Firebase error:', error);
          if (error.message && error.message.includes('blocked') || error.code === 'unavailable') {
            setFirebaseError('Firebase is being blocked by browser extension. Please disable it for this site.');
          } else {
            setFirebaseError('Failed to load portfolio. Please check Firebase configuration.');
          }
        }
      );

      return () => unsubscribe();
    } catch (error) {
      console.error('Error setting up Firebase listener:', error);
      if (error.message && error.message.includes('blocked')) {
        setFirebaseError('Firebase is being blocked by browser extension. Please disable ad blockers/privacy tools for this site.');
      } else {
        setFirebaseError('Firebase connection error. Please check your configuration.');
      }
    }
  }, [currentProfile]);

  const isCryptoAsset = (asset) => {
    const cryptoIds = ['bitcoin', 'ethereum', 'cardano', 'solana', 'binancecoin', 'ripple', 'btc', 'eth', 'ada', 'sol', 'bnb', 'xrp'];
    return cryptoIds.includes(asset.toLowerCase());
  };

  const updatePortfolioValue = useCallback(async () => {
    if (portfolio.length === 0) {
      setTotalValue(0);
      setTotalCost(0);
      setTotalGain(0);
      setPortfolioPrices({});
      return;
    }

    setUpdatingValues(true);
    try {
      const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5001';
      let totalVal = 0;
      let totalCostVal = 0;
      const newPrices = {};

      const cryptoAssets = [];
      const stockAssets = [];

      portfolio.forEach(item => {
        const assetMarketType = item.marketType || (isCryptoAsset(item.asset) ? 'crypto' : 'stock');
        if (assetMarketType === 'crypto') {
          cryptoAssets.push(item.asset.toLowerCase());
        } else {
          stockAssets.push(item.asset.toUpperCase());
        }
      });

      if (cryptoAssets.length > 0) {
        try {
          const uniqueCryptoAssets = [...new Set(cryptoAssets)];
          const response = await axios.get(`${API_URL}/api/crypto?ids=${uniqueCryptoAssets.join(',')}`, {
            timeout: 8000
          });
          const data = response.data;
          if (data) {
            uniqueCryptoAssets.forEach(asset => {
              if (data[asset] && data[asset].usd) {
                newPrices[asset] = data[asset].usd;
              }
            });
          }
        } catch (cryptoError) {
          console.warn('Failed to fetch crypto prices:', cryptoError.message);
        }
      }

      if (stockAssets.length > 0) {
        const uniqueStockAssets = [...new Set(stockAssets)];
        const stockPromises = uniqueStockAssets.map(async (symbol) => {
          try {
            const response = await axios.get(`${API_URL}/api/stock?symbol=${symbol}`, {
              timeout: 8000
            });
            const data = response.data;
            if (data && data['Global Quote']) {
              return { symbol: symbol.toLowerCase(), price: parseFloat(data['Global Quote']['05. price']) };
            }
            return null;
          } catch (error) {
            console.warn(`Failed to fetch price for ${symbol}:`, error.message);
            return null;
          }
        });

        const stockResults = await Promise.all(stockPromises);
        stockResults.forEach(result => {
          if (result) {
            newPrices[result.symbol] = result.price;
          }
        });
      }

      portfolio.forEach(item => {
        const assetKey = item.asset.toLowerCase();
        const currentPrice = newPrices[assetKey] || item.purchasePrice;
        
        const itemValue = currentPrice * item.quantity;
        const itemCost = item.purchasePrice * item.quantity;
        
        totalVal += itemValue;
        totalCostVal += itemCost;
      });

      setPortfolioPrices(newPrices);
      setTotalValue(totalVal);
      setTotalCost(totalCostVal);
      setTotalGain(totalVal - totalCostVal);
    } catch (error) {
      console.error('Error updating portfolio value:', error);
      setPortfolioPrices(prevPrices => {
        let totalVal = 0;
        let totalCostVal = 0;
        portfolio.forEach(item => {
          const assetKey = item.asset.toLowerCase();
          const currentPrice = prevPrices[assetKey] || item.purchasePrice;
          totalVal += currentPrice * item.quantity;
          totalCostVal += item.purchasePrice * item.quantity;
        });
        setTotalValue(totalVal);
        setTotalCost(totalCostVal);
        setTotalGain(totalVal - totalCostVal);
        return prevPrices;
      });
    } finally {
      setUpdatingValues(false);
    }
  }, [portfolio]);

  useEffect(() => {
    if (portfolio.length === 0) {
      setTotalValue(0);
      setTotalCost(0);
      setTotalGain(0);
      setPortfolioPrices({});
      return;
    }

    const timeoutId = setTimeout(() => {
      updatePortfolioValue();
    }, 500);

    return () => clearTimeout(timeoutId);
  }, [portfolio, updatePortfolioValue]);

  useEffect(() => {
    if (priceData && priceData.usd && selectedAsset) {
      setPortfolioPrices(prev => ({
        ...prev,
        [selectedAsset]: priceData.usd
      }));
      const hasAsset = portfolio.some(item => 
        item.asset.toLowerCase() === selectedAsset.toLowerCase()
      );
      if (hasAsset) {
        updatePortfolioValue();
      }
    }
  }, [priceData, selectedAsset, portfolio, updatePortfolioValue]);

  const handleAddToPortfolio = async (e) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    
    setFormError(null);
    
    console.log('Form submitted', { currentProfile, addForm, db: !!db });
    
    if (!db) {
      const errorMsg = 'Firebase is not configured. Please check your .env file with Firebase credentials.';
      console.error(errorMsg);
      setFormError(errorMsg);
      return;
    }

    if (!currentProfile) {
      const errorMsg = 'Please select a profile first before adding assets to your portfolio.';
      console.warn(errorMsg);
      setFormError(errorMsg);
      return;
    }

    if (!addForm.asset) {
      setFormError('Please select an asset from the dropdown');
      return;
    }

    if (!addForm.quantity || addForm.quantity.trim() === '') {
      setFormError('Please enter a quantity');
      return;
    }

    if (!addForm.purchasePrice || addForm.purchasePrice.trim() === '') {
      setFormError('Please enter a purchase price');
      return;
    }

    const quantity = parseFloat(addForm.quantity);
    const purchasePrice = parseFloat(addForm.purchasePrice);

    if (isNaN(quantity) || isNaN(purchasePrice)) {
      setFormError('Please enter valid numbers for quantity and purchase price');
      return;
    }

    if (quantity <= 0) {
      setFormError('Quantity must be greater than 0');
      return;
    }

    if (purchasePrice <= 0) {
      setFormError('Purchase price must be greater than 0');
      return;
    }

    setLoading(true);
    setFirebaseError(null);
    setSuccessMessage(null);
    
    try {
      const selectedAssetObj = availableAssets.find(asset => asset.id === addForm.asset);
      const displayName = selectedAssetObj ? `${selectedAssetObj.name} (${selectedAssetObj.symbol})` : addForm.asset;
      
      const portfolioData = {
        asset: addForm.asset,
        name: displayName,
        quantity: quantity,
        purchasePrice: purchasePrice,
        marketType: addForm.marketType,
        profileId: currentProfile,
        profileName: currentProfileName,
        addedAt: new Date().toISOString()
      };

      console.log('Adding portfolio item:', portfolioData);
      
      const docRef = await addDoc(collection(db, 'portfolio'), portfolioData);
      console.log('Portfolio item added successfully with ID:', docRef.id);
      
      setAddForm({ marketType: 'crypto', asset: '', quantity: '', purchasePrice: '' });
      setFirebaseError(null);
      setFormError(null);
      
      setSuccessMessage(`Successfully added ${displayName} to portfolio!`);
      setTimeout(() => setSuccessMessage(null), 3000);
      
      console.log(`Successfully added ${displayName} to portfolio`);
    } catch (error) {
      console.error('Error saving portfolio item:', error);
      console.error('Error details:', {
        code: error.code,
        message: error.message,
        stack: error.stack
      });
      
      let errorMessage = 'Failed to add to portfolio. ';
      
      if (error.code === 'permission-denied') {
        errorMessage += 'Permission denied. Please check your Firebase security rules.';
      } else if (error.message && error.message.includes('blocked')) {
        errorMessage += 'Firebase is being blocked by browser extension.';
      } else if (error.code === 'unavailable') {
        errorMessage += 'Firebase service is unavailable.';
      } else if (error.code === 'failed-precondition') {
        errorMessage += 'Firestore index required.';
      } else {
        errorMessage += error.message || 'Unknown error occurred.';
      }
      
      setFormError(errorMessage);
      setSuccessMessage(null);
    } finally {
      setLoading(false);
    }
  };

  const handleRemoveFromPortfolio = async (id) => {
    if (!db) {
      setFormError('Firebase is not configured. Please check your .env file.');
      return;
    }

    if (!window.confirm('Are you sure you want to remove this asset from your portfolio?')) {
      return;
    }

    setLoading(true);
    try {
      console.log('Deleting portfolio item:', id);
      await deleteDoc(doc(db, 'portfolio', id));
      console.log('Portfolio item deleted successfully');
      setFirebaseError(null);
      setFormError(null);
    } catch (error) {
      console.error('Error removing from portfolio:', error);
      let errorMessage = 'Failed to remove from portfolio. ';
      if (error.code === 'permission-denied') {
        errorMessage += 'Permission denied. Please check your Firebase security rules.';
      } else if (error.message && error.message.includes('blocked')) {
        errorMessage += 'Firebase is being blocked by browser extension.';
      } else {
        errorMessage += error.message || 'Unknown error occurred.';
      }
      setFormError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  if (!currentProfile) {
    return (
      <div className="card portfolio-panel">
        <div className="card-title">📊 Portfolio</div>
        <div className="empty-portfolio-state">
          <div className="empty-portfolio-icon">📊</div>
          <div className="empty-portfolio-message">
            <p>No profile selected</p>
            <p className="empty-portfolio-subtitle">Please select or create a profile to view your portfolio.</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="card portfolio-panel">
      <div className="card-title">📊 Portfolio</div>

      {firebaseError && (
        <div className="firebase-error">
          ⚠️ {firebaseError}
        </div>
      )}

      {formError && (
        <div className="firebase-error">
          ⚠️ {formError}
        </div>
      )}

      {successMessage && (
        <div className="success-message" style={{
          background: 'rgba(74, 222, 128, 0.1)',
          border: '1px solid rgba(74, 222, 128, 0.3)',
          borderRadius: '10px',
          padding: '12px 15px',
          marginBottom: '20px',
          color: '#4ade80',
          fontSize: '0.9rem',
          lineHeight: '1.4'
        }}>
          ✅ {successMessage}
        </div>
      )}

      <div className="portfolio-summary">
        {updatingValues && (
          <div className="updating-indicator">
            <span>🔄 Updating prices...</span>
          </div>
        )}
        <div className="summary-item">
          <div className="summary-label">Total Value</div>
          <div className="summary-value">
            {updatingValues ? '...' : `$${totalValue.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`}
          </div>
        </div>
        <div className="summary-item">
          <div className="summary-label">Total Cost</div>
          <div className="summary-value">${totalCost.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div>
        </div>
        <div className="summary-item">
          <div className="summary-label">Total Gain/Loss</div>
          <div className={`summary-value ${totalGain >= 0 ? 'positive' : 'negative'}`}>
            {updatingValues ? '...' : (
              <>
                ${totalGain.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                {totalCost > 0 && (
                  <span className="gain-percent">
                    ({((totalGain / totalCost) * 100).toFixed(2)}%)
                  </span>
                )}
              </>
            )}
          </div>
        </div>
      </div>

      <form 
        onSubmit={(e) => {
          e.preventDefault();
          e.stopPropagation();
          handleAddToPortfolio(e);
        }} 
        className="add-form" 
        noValidate
      >
        <div className="form-group">
          <label htmlFor="market-type">Market Type</label>
          <select
            id="market-type"
            value={addForm.marketType}
            onChange={(e) => setAddForm({ ...addForm, marketType: e.target.value })}
            className="form-select"
            disabled={loading || !currentProfile}
          >
            <option value="crypto">🪙 Cryptocurrency</option>
            <option value="stock">📊 Stock Market</option>
          </select>
        </div>

        <div className="form-group">
          <label htmlFor="asset">Asset</label>
          <select
            id="asset"
            value={addForm.asset}
            onChange={(e) => setAddForm({ ...addForm, asset: e.target.value })}
            className="form-select"
            required
            disabled={loading || !currentProfile}
          >
            <option value="">Select an asset</option>
            {availableAssets.map((asset) => (
              <option key={asset.id} value={asset.id}>
                {asset.name} ({asset.symbol})
              </option>
            ))}
          </select>
          {assetPrice && (
            <div className="asset-price-info">
              Current Price: ${assetPrice.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </div>
          )}
        </div>

        <div className="form-row">
          <div className="form-group">
            <label htmlFor="quantity">Quantity</label>
            <input
              id="quantity"
              type="number"
              placeholder="0.0000"
              value={addForm.quantity}
              onChange={(e) => {
                const value = e.target.value;
                if (value === '' || /^\d*\.?\d*$/.test(value)) {
                  setAddForm(prev => ({ ...prev, quantity: value }));
                }
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && e.target.form) {
                  e.preventDefault();
                  handleAddToPortfolio(e);
                }
              }}
              className="form-input"
              step="0.0001"
              min="0"
              required
              disabled={loading || !currentProfile}
              autoComplete="off"
            />
          </div>

          <div className="form-group">
            <label htmlFor="purchase-price">Purchase Price</label>
            <input
              id="purchase-price"
              type="number"
              placeholder="0.00"
              value={addForm.purchasePrice}
              onChange={(e) => {
                const value = e.target.value;
                if (value === '' || /^\d*\.?\d*$/.test(value)) {
                  setAddForm(prev => ({ ...prev, purchasePrice: value }));
                }
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && e.target.form) {
                  e.preventDefault();
                  handleAddToPortfolio(e);
                }
              }}
              className="form-input"
              step="0.01"
              min="0"
              required
              disabled={loading || !currentProfile}
              autoComplete="off"
            />
          </div>
        </div>

        {assetPrice && (
          <button
            type="button"
            onClick={() => {
              setAddForm(prev => ({
                ...prev,
                quantity: '1',
                purchasePrice: assetPrice.toFixed(2)
              }));
            }}
            className="btn-quick-fill"
            disabled={loading || !currentProfile}
          >
            Quick Fill (Current Price)
          </button>
        )}

        <div className="form-buttons">
          <button 
            type="submit" 
            className="btn-primary" 
            disabled={loading || !currentProfile}
          >
            {loading ? 'Adding...' : 'Add to Portfolio'}
          </button>
        </div>

        {!currentProfile && (
          <div className="form-warning">
            ⚠️ Please select a profile from the navbar to add assets
          </div>
        )}
      </form>

      <div className="portfolio-list">
        <div className="portfolio-list-header">Holdings</div>
        {portfolio.length === 0 ? (
          <div className="empty-portfolio">No holdings yet. Add some assets to get started!</div>
        ) : (
          <div className="portfolio-items">
            {portfolio.map((item) => {
              const itemCost = item.quantity * item.purchasePrice;
              const assetKey = item.asset.toLowerCase();
              const currentPrice = portfolioPrices[assetKey] || item.purchasePrice;
              const currentValue = currentPrice * item.quantity;
              const itemGain = currentValue - itemCost;
              const itemGainPercent = itemCost > 0 ? ((itemGain / itemCost) * 100) : 0;
              
              const displayName = item.name || item.asset;
              const displayNameFormatted = displayName ? displayName.toUpperCase() : item.asset.toUpperCase();
              
              return (
                <div key={item.id} className="portfolio-item">
                  <div className="portfolio-item-info">
                    <div className="portfolio-item-asset">
                      {displayNameFormatted}
                      <span className="portfolio-item-type">
                        {item.marketType === 'crypto' ? ' 🪙' : ' 📊'}
                      </span>
                    </div>
                    <div className="portfolio-item-details">
                      {item.quantity} @ ${item.purchasePrice.toFixed(2)}
                    </div>
                    <div className="portfolio-item-metrics">
                      <div className="portfolio-item-cost">
                        Cost: ${itemCost.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </div>
                      <div className="portfolio-item-value">
                        Value: ${currentValue.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </div>
                      <div className={`portfolio-item-gain ${itemGain >= 0 ? 'positive' : 'negative'}`}>
                        {itemGain >= 0 ? '↑' : '↓'} ${Math.abs(itemGain).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} ({itemGainPercent >= 0 ? '+' : ''}{itemGainPercent.toFixed(2)}%)
                      </div>
                    </div>
                  </div>
                  <button
                    className="remove-btn"
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      handleRemoveFromPortfolio(item.id);
                    }}
                    title="Remove from portfolio"
                    disabled={loading}
                    type="button"
                  >
                    ×
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

export default PortfolioPanel;
