import React, { useState, useEffect, useCallback } from 'react';
import Navbar from '../components/Navbar.jsx';
import MarketSelector from '../components/MarketSelector.jsx';
import PriceTicker from '../components/PriceTicker.jsx';
import ChartPanel from '../components/ChartPanel.jsx';
import PortfolioPanel from '../components/PortfolioPanel.jsx';
import '../App.css';

function Dashboard() {
  const [currentProfile, setCurrentProfile] = useState(null);
  const [currentProfileName, setCurrentProfileName] = useState(null);
  const [marketType, setMarketType] = useState('crypto');
  const [selectedAsset, setSelectedAsset] = useState('bitcoin');
  const [priceData, setPriceData] = useState(null);

  const handleProfilesChange = (profilesData) => {
    // Find current profile name
    if (currentProfile && profilesData) {
      const profileData = profilesData.find(p => p.id === currentProfile);
      if (profileData) {
        setCurrentProfileName(profileData.name);
      }
    }
  };

  const fetchPriceData = useCallback(async () => {
    try {
      const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5001';
      
      // Create abort controller for timeout
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 10000);
      
      // First check if server is running
      try {
        const healthCheck = await fetch(`${API_URL}/health`, { 
          method: 'GET',
          signal: controller.signal
        });
        clearTimeout(timeoutId);
        if (!healthCheck.ok) {
          throw new Error('Backend server is not responding');
        }
      } catch (healthError) {
        clearTimeout(timeoutId);
        if (healthError.name === 'AbortError') {
          throw new Error('Connection timeout. Please check if the backend server is running on port 5001.');
        }
        console.error('Backend server health check failed:', healthError);
        throw new Error('Cannot connect to backend server. Please make sure the server is running on port 5001.');
      }
      
      // Create new controller for actual API call
      const apiController = new AbortController();
      const apiTimeoutId = setTimeout(() => apiController.abort(), 10000);
      
      if (marketType === 'crypto') {
        const response = await fetch(`${API_URL}/api/crypto?ids=${selectedAsset}`, {
          signal: apiController.signal
        });
        clearTimeout(apiTimeoutId);
        if (!response.ok) {
          const errorData = await response.json().catch(() => ({}));
          throw new Error(errorData.error || errorData.message || `HTTP error! status: ${response.status}`);
        }
        const data = await response.json();
        if (data && data[selectedAsset]) {
          setPriceData(data[selectedAsset]);
        } else {
          throw new Error(`No data found for ${selectedAsset}`);
        }
      } else {
        const response = await fetch(`${API_URL}/api/stock?symbol=${selectedAsset}`, {
          signal: apiController.signal
        });
        clearTimeout(apiTimeoutId);
        if (!response.ok) {
          const errorData = await response.json().catch(() => ({}));
          throw new Error(errorData.error || errorData.message || `HTTP error! status: ${response.status}`);
        }
        const data = await response.json();
        if (data['Global Quote']) {
          const quote = data['Global Quote'];
          setPriceData({
            usd: parseFloat(quote['05. price']),
            usd_24h_change: parseFloat(quote['10. change percent'].replace('%', ''))
          });
        } else if (data.error) {
          throw new Error(data.error || data.message || 'Failed to fetch stock data');
        } else {
          throw new Error('Invalid response from stock API');
        }
      }
    } catch (error) {
      console.error('Error fetching price data:', error);
      setPriceData(null);
      // Log errors silently without showing alerts
      if (error.name === 'AbortError') {
        console.warn('Request timeout - please check your internet connection');
      } else if (error.message.includes('Cannot connect')) {
        console.warn('Cannot connect to backend server');
      } else {
        console.warn(`Failed to fetch ${marketType} data:`, error.message);
      }
    }
  }, [marketType, selectedAsset]);

  useEffect(() => {
    // Clear price data when switching markets for smoother transition
    setPriceData(null);
    
    const interval = setInterval(() => {
      // Refresh price data every 30 seconds
      if (selectedAsset) {
        fetchPriceData();
      }
    }, 30000);

    fetchPriceData();

    return () => clearInterval(interval);
  }, [fetchPriceData, selectedAsset, marketType]);

  return (
    <div className="App">
      <Navbar 
        currentProfile={currentProfile}
        setCurrentProfile={setCurrentProfile}
        onProfilesChange={handleProfilesChange}
      />
      
      <div className="App-container">
        <div className="App-main">
          <MarketSelector
            marketType={marketType}
            setMarketType={setMarketType}
            selectedAsset={selectedAsset}
            setSelectedAsset={setSelectedAsset}
          />
          
          <PriceTicker
            marketType={marketType}
            selectedAsset={selectedAsset}
            priceData={priceData}
          />
          
          <ChartPanel
            marketType={marketType}
            selectedAsset={selectedAsset}
          />
        </div>
        
        <div className="App-sidebar">
          <PortfolioPanel
            currentProfile={currentProfile}
            currentProfileName={currentProfileName}
            marketType={marketType}
            selectedAsset={selectedAsset}
            priceData={priceData}
          />
        </div>
      </div>
    </div>
  );
}

export default Dashboard;


