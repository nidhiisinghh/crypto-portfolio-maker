import React, { useState, useEffect } from 'react';
import { collection, addDoc } from 'firebase/firestore';
import { db } from '../firebase.jsx';
import axios from 'axios';
import './AddProfile.css';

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

function AddProfile({ onToggle, isOpen, onProfileAdded }) {
  const [toggle, setToggle] = useState(isOpen);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    marketType: 'crypto',
    asset: '',
    quantity: '',
    purchasePrice: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [availableAssets, setAvailableAssets] = useState([]);
  const [assetPrice, setAssetPrice] = useState(null);

  useEffect(() => {
    setToggle(isOpen);
  }, [isOpen]);

  useEffect(() => {
    const assets = formData.marketType === 'crypto' ? CRYPTO_ASSETS : STOCK_ASSETS;
    setAvailableAssets(assets);
    setFormData(prev => ({ ...prev, asset: '' }));
    setAssetPrice(null);
  }, [formData.marketType]);

  useEffect(() => {
    if (formData.asset) {
      fetchAssetPrice();
    }
  }, [formData.asset, formData.marketType]);

  const fetchAssetPrice = async () => {
    if (!formData.asset) return;

    try {
      const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5001';
      
      if (formData.marketType === 'crypto') {
        const response = await axios.get(`${API_URL}/api/crypto?ids=${formData.asset}`);
        if (response.data && response.data[formData.asset]) {
          const p = response.data[formData.asset].usd;
          setAssetPrice(p);
          return p;
        }
      } else {
        const response = await axios.get(`${API_URL}/api/stock?symbol=${formData.asset}`);
        if (response.data && response.data['Global Quote']) {
          const p = parseFloat(response.data['Global Quote']['05. price']);
          setAssetPrice(p);
          return p;
        }
      }
    } catch (error) {
      console.error('Error fetching asset price:', error);
      setAssetPrice(null);
      return null;
    }
  };

  const handleToggle = (newToggle) => {
    setToggle(newToggle);
    if (onToggle) {
      onToggle(newToggle);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!db) {
      setError('Firebase is not configured. Please check your .env file.');
      return;
    }

    if (!formData.name.trim()) {
      setError('Please enter a profile name');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const profileData = {
        name: formData.name.trim(),
        email: formData.email.trim() || null,
        createdAt: new Date().toISOString()
      };

      const profileRef = await addDoc(collection(db, 'profiles'), profileData);
      console.log('Profile created successfully with ID:', profileRef.id);

      // If asset data is provided, add it to portfolio
      if (formData.asset && formData.quantity && formData.purchasePrice) {
        if (parseFloat(formData.quantity) > 0 && parseFloat(formData.purchasePrice) > 0) {
          await addDoc(collection(db, 'portfolio'), {
            profileId: profileRef.id,
            asset: formData.asset.trim(),
            quantity: parseFloat(formData.quantity),
            purchasePrice: parseFloat(formData.purchasePrice),
            marketType: formData.marketType,
            addedAt: new Date().toISOString()
          });
          console.log('Initial asset added to portfolio');
        }
      }

      // Reset form
      setFormData({
        name: '',
        email: '',
        marketType: 'crypto',
        asset: '',
        quantity: '',
        purchasePrice: ''
      });
      setAssetPrice(null);
      setToggle(false);
      if (onToggle) onToggle(false);
      if (onProfileAdded) onProfileAdded();
      
      // Show success message
      alert(`Profile "${profileData.name}" created successfully!`);
    } catch (error) {
      console.error('Error adding profile:', error);
      setError('Failed to add profile. ' + (error.message || 'Unknown error'));
    } finally {
      setLoading(false);
    }
  };

  const handleQuickFill = async () => {
    // ensure we have the latest price; fetch if necessary
    let price = assetPrice;
    if (!price) {
      price = await fetchAssetPrice();
    }
    if (price) {
      setFormData(prev => ({
        ...prev,
        quantity: '1',
        purchasePrice: parseFloat(price).toFixed(2)
      }));
    } else {
      setError('Unable to fetch current price. Try again later.');
    }
  };

  return (
    <div className="add-profile-wrapper">
      <button 
        className="add-profile-btn" 
        onClick={() => handleToggle(!toggle)}
      >
        {toggle ? '✕ Cancel' : '+ Add Profile'}
      </button>

      {toggle && (
        <div className="add-profile-form-container">
          <form onSubmit={handleSubmit} className="add-profile-form">
              <h3 className="form-title">Add New Profile</h3>

              {error && (
                <div className="form-error">
                  ⚠️ {error}
                </div>
              )}

              <div className="form-group">
                <label htmlFor="profile-name">Profile Name *</label>
                <input
                  id="profile-name"
                  type="text"
                  placeholder="Enter profile name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  required
                  className="form-input"
                />
              </div>

              <div className="form-group">
                <label htmlFor="profile-email">Email (Optional)</label>
                <input
                  id="profile-email"
                  type="email"
                  placeholder="Enter email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="form-input"
                />
              </div>

              <div className="form-divider">
                <span>Optional: Add Initial Asset</span>
              </div>

              <div className="form-group">
                <label htmlFor="market-type">Market Type</label>
                <select
                  id="market-type"
                  value={formData.marketType}
                  onChange={(e) => setFormData({ ...formData, marketType: e.target.value })}
                  className="form-select"
                >
                  <option value="crypto">🪙 Cryptocurrency</option>
                  <option value="stock">📊 Stock Market</option>
                </select>
              </div>

              <div className="form-group">
                <label htmlFor="asset">Asset</label>
                <select
                  id="asset"
                  value={formData.asset}
                  onChange={(e) => setFormData({ ...formData, asset: e.target.value })}
                  className="form-select"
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
                    value={formData.quantity}
                    onChange={(e) => setFormData({ ...formData, quantity: e.target.value })}
                    step="0.0001"
                    min="0"
                    className="form-input"
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="purchase-price">Purchase Price</label>
                  <input
                    id="purchase-price"
                    type="number"
                    placeholder="0.00"
                    value={formData.purchasePrice}
                    onChange={(e) => setFormData({ ...formData, purchasePrice: e.target.value })}
                    step="0.01"
                    min="0"
                    className="form-input"
                  />
                </div>
              </div>

              {assetPrice && (
                <button
                  type="button"
                  onClick={handleQuickFill}
                  className="btn-quick-fill"
                >
                  Quick Fill (Current Price)
                </button>
              )}

              <div className="form-actions">
                <button
                  type="submit"
                  className="btn-submit"
                  disabled={loading}
                >
                  {loading ? 'Creating...' : 'Create Profile'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setToggle(false);
                    if (onToggle) onToggle(false);
                  }}
                  className="btn-cancel"
                >
                  Cancel
                </button>
              </div>
          </form>
        </div>
      )}
    </div>
  );
}

export default AddProfile;

