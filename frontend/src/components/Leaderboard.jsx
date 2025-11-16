import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { collection, onSnapshot, query, orderBy } from 'firebase/firestore';
import { db } from '../firebase.jsx';
import axios from 'axios';
import Navbar from './Navbar.jsx';
import './Leaderboard.css';

function Leaderboard() {
  const [currentProfile, setCurrentProfile] = useState(null);
  const [profiles, setProfiles] = useState([]);
  const [portfolioData, setPortfolioData] = useState({});
  const [leaderboard, setLeaderboard] = useState([]);
  const [loading, setLoading] = useState(true);
  const [sortBy, setSortBy] = useState('totalValue'); // 'totalValue', 'roi', 'gain'
  const [selectedProfile1, setSelectedProfile1] = useState(null);
  const [selectedProfile2, setSelectedProfile2] = useState(null);
  const [firebaseError, setFirebaseError] = useState(null);

  // Fetch all profiles
  useEffect(() => {
    if (!db) {
      setFirebaseError('Firebase is not configured. Please check your .env file.');
      setLoading(false);
      return;
    }

    try {
      const q = query(
        collection(db, 'profiles'),
        orderBy('createdAt', 'desc')
      );
      const unsubscribe = onSnapshot(
        q,
        (querySnapshot) => {
          const profilesData = [];
          querySnapshot.forEach((doc) => {
            profilesData.push({ id: doc.id, ...doc.data() });
          });
          setProfiles(profilesData);
          setFirebaseError(null);
        },
        (error) => {
          console.error('Firebase error:', error);
          setFirebaseError('Failed to load profiles.');
          setLoading(false);
        }
      );

      return () => unsubscribe();
    } catch (error) {
      console.error('Error setting up Firebase listener:', error);
      setFirebaseError('Firebase connection error.');
      setLoading(false);
    }
  }, []);

  // Fetch portfolio data for all profiles
  useEffect(() => {
    if (!db || profiles.length === 0) {
      setLoading(false);
      return;
    }

    try {
      const portfolioQuery = query(
        collection(db, 'portfolio'),
        orderBy('addedAt', 'desc')
      );
      const unsubscribe = onSnapshot(
        portfolioQuery,
        (querySnapshot) => {
          const portfolioMap = {};
          querySnapshot.forEach((doc) => {
            const data = doc.data();
            if (data.profileId) {
              if (!portfolioMap[data.profileId]) {
                portfolioMap[data.profileId] = [];
              }
              portfolioMap[data.profileId].push({ id: doc.id, ...data });
            }
          });
          setPortfolioData(portfolioMap);
        },
        (error) => {
          console.error('Firebase error:', error);
        }
      );

      return () => unsubscribe();
    } catch (error) {
      console.error('Error setting up portfolio listener:', error);
    }
  }, [profiles]);

  // Calculate portfolio metrics and create leaderboard
  useEffect(() => {
    if (profiles.length === 0) {
      setLeaderboard([]);
      setLoading(false);
      return;
    }

    const calculatePortfolioMetrics = async () => {
      setLoading(true);
      const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5001';
      const leaderboardData = [];

      for (const profile of profiles) {
        const portfolio = portfolioData[profile.id] || [];
        
        if (portfolio.length === 0) {
          leaderboardData.push({
            profileId: profile.id,
            profileName: profile.name,
            profileEmail: profile.email,
            totalValue: 0,
            totalCost: 0,
            totalGain: 0,
            roi: 0,
            holdingsCount: 0,
            holdings: []
          });
          continue;
        }

        let totalValue = 0;
        let totalCost = 0;

        for (const item of portfolio) {
          let currentPrice = 0;
          const assetMarketType = item.marketType || (isCryptoAsset(item.asset) ? 'crypto' : 'stock');

          try {
            if (assetMarketType === 'crypto') {
              const response = await axios.get(`${API_URL}/api/crypto?ids=${item.asset}`, {
                timeout: 5000
              });
              const data = response.data;
              if (data && data[item.asset]) {
                currentPrice = data[item.asset].usd;
              }
            } else {
              const response = await axios.get(`${API_URL}/api/stock?symbol=${item.asset}`, {
                timeout: 5000
              });
              const data = response.data;
              if (data && data['Global Quote']) {
                currentPrice = parseFloat(data['Global Quote']['05. price']);
              }
            }
          } catch (itemError) {
            console.warn(`Failed to fetch price for ${item.asset}:`, itemError.message);
            currentPrice = item.purchasePrice;
          }

          const itemValue = currentPrice * item.quantity;
          const itemCost = item.purchasePrice * item.quantity;

          totalValue += itemValue;
          totalCost += itemCost;
        }

        const totalGain = totalValue - totalCost;
        const roi = totalCost > 0 ? (totalGain / totalCost) * 100 : 0;

        leaderboardData.push({
          profileId: profile.id,
          profileName: profile.name,
          profileEmail: profile.email,
          totalValue,
          totalCost,
          totalGain,
          roi,
          holdingsCount: portfolio.length,
          holdings: portfolio
        });
      }

      // Sort leaderboard
      leaderboardData.sort((a, b) => {
        if (sortBy === 'totalValue') {
          return b.totalValue - a.totalValue;
        } else if (sortBy === 'roi') {
          return b.roi - a.roi;
        } else if (sortBy === 'gain') {
          return b.totalGain - a.totalGain;
        }
        return 0;
      });

      setLeaderboard(leaderboardData);
      setLoading(false);
    };

    calculatePortfolioMetrics();
  }, [profiles, portfolioData, sortBy]);

  const isCryptoAsset = (asset) => {
    const cryptoIds = ['bitcoin', 'ethereum', 'cardano', 'solana', 'binancecoin', 'ripple', 'btc', 'eth', 'ada', 'sol', 'bnb', 'xrp'];
    return cryptoIds.includes(asset.toLowerCase());
  };

  const profile1Data = leaderboard.find(p => p.profileId === selectedProfile1);
  const profile2Data = leaderboard.find(p => p.profileId === selectedProfile2);

  if (loading) {
    return (
      <div className="App">
        <Navbar 
          currentProfile={currentProfile}
          setCurrentProfile={setCurrentProfile}
        />
        <div className="App-container">
          <div className="card" style={{ gridColumn: '1 / -1' }}>
            <div className="card-title">🏆 Portfolio Leaderboard</div>
            <div className="loading-state">
              <div className="loading-spinner"></div>
              <p>Loading leaderboard...</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="App">
      <Navbar 
        currentProfile={currentProfile}
        setCurrentProfile={setCurrentProfile}
      />
      <div className="App-container">
        <div className="page-actions" style={{ marginBottom: '12px' }}>
          <Link to="/" className="btn-cancel">🏠 Home</Link>
        </div>
        {firebaseError && (
          <div className="firebase-error" style={{ gridColumn: '1 / -1' }}>
            ⚠️ {firebaseError}
          </div>
        )}

        {profiles.length === 0 ? (
          <div className="card" style={{ gridColumn: '1 / -1' }}>
            <div className="card-title">🏆 Portfolio Leaderboard</div>
            <div className="empty-state">
              <div className="empty-icon">📊</div>
              <p>No profiles found. Create a profile to get started!</p>
            </div>
          </div>
        ) : (
          <>
            <div className="card leaderboard-list" style={{ gridColumn: '1 / -1' }}>
              <div className="card-title">🏆 Portfolio Leaderboard</div>
              <div className="leaderboard-controls">
                <div className="sort-control">
                  <label>Sort by:</label>
                  <select value={sortBy} onChange={(e) => setSortBy(e.target.value)} className="form-input">
                    <option value="totalValue">Total Value</option>
                    <option value="roi">ROI %</option>
                    <option value="gain">Total Gain/Loss</option>
                  </select>
                </div>
              </div>
              <div className="leaderboard-items">
                {leaderboard.map((entry, index) => (
                  <div
                    key={entry.profileId}
                    className={`leaderboard-item ${selectedProfile1 === entry.profileId || selectedProfile2 === entry.profileId ? 'selected' : ''}`}
                    onClick={() => {
                      if (!selectedProfile1) {
                        setSelectedProfile1(entry.profileId);
                      } else if (!selectedProfile2 && selectedProfile1 !== entry.profileId) {
                        setSelectedProfile2(entry.profileId);
                      } else if (selectedProfile1 === entry.profileId) {
                        setSelectedProfile1(null);
                      } else if (selectedProfile2 === entry.profileId) {
                        setSelectedProfile2(null);
                      }
                    }}
                  >
                    <div className="rank-badge">
                      {index === 0 ? '🥇' : index === 1 ? '🥈' : index === 2 ? '🥉' : `#${index + 1}`}
                    </div>
                    <div className="leaderboard-item-content">
                      <div className="leaderboard-item-name">{entry.profileName}</div>
                      {entry.profileEmail && (
                        <div className="leaderboard-item-email">{entry.profileEmail}</div>
                      )}
                      <div className="leaderboard-item-stats">
                        <div className="stat">
                          <span className="stat-label">Value:</span>
                          <span className="stat-value">${entry.totalValue.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                        </div>
                        <div className="stat">
                          <span className="stat-label">ROI:</span>
                          <span className={`stat-value ${entry.roi >= 0 ? 'positive' : 'negative'}`}>
                            {entry.roi.toFixed(2)}%
                          </span>
                        </div>
                        <div className="stat">
                          <span className="stat-label">Holdings:</span>
                          <span className="stat-value">{entry.holdingsCount}</span>
                        </div>
                      </div>
                    </div>
                    {(selectedProfile1 === entry.profileId || selectedProfile2 === entry.profileId) && (
                      <div className="selected-indicator">✓</div>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {(selectedProfile1 || selectedProfile2) && (
              <div className="card comparison-panel" style={{ gridColumn: '1 / -1' }}>
                <div className="card-title">Comparison</div>
                {selectedProfile1 && selectedProfile2 ? (
                  <div className="comparison-view">
                    <div className="comparison-profile">
                      <div className="comparison-header">
                        <h3>{profile1Data?.profileName}</h3>
                        <span className="comparison-badge">Profile 1</span>
                      </div>
                      <div className="comparison-metrics">
                        <div className="metric">
                          <span className="metric-label">Total Value</span>
                          <span className="metric-value">${profile1Data?.totalValue.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                        </div>
                        <div className="metric">
                          <span className="metric-label">Total Cost</span>
                          <span className="metric-value">${profile1Data?.totalCost.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                        </div>
                        <div className="metric">
                          <span className="metric-label">Gain/Loss</span>
                          <span className={`metric-value ${profile1Data?.totalGain >= 0 ? 'positive' : 'negative'}`}>
                            ${profile1Data?.totalGain.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                          </span>
                        </div>
                        <div className="metric">
                          <span className="metric-label">ROI</span>
                          <span className={`metric-value ${profile1Data?.roi >= 0 ? 'positive' : 'negative'}`}>
                            {profile1Data?.roi.toFixed(2)}%
                          </span>
                        </div>
                        <div className="metric">
                          <span className="metric-label">Holdings</span>
                          <span className="metric-value">{profile1Data?.holdingsCount}</span>
                        </div>
                      </div>
                    </div>

                    <div className="comparison-vs">
                      <div className="vs-line"></div>
                      <div className="vs-text">VS</div>
                      <div className="vs-line"></div>
                    </div>

                    <div className="comparison-profile">
                      <div className="comparison-header">
                        <h3>{profile2Data?.profileName}</h3>
                        <span className="comparison-badge">Profile 2</span>
                      </div>
                      <div className="comparison-metrics">
                        <div className="metric">
                          <span className="metric-label">Total Value</span>
                          <span className="metric-value">${profile2Data?.totalValue.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                        </div>
                        <div className="metric">
                          <span className="metric-label">Total Cost</span>
                          <span className="metric-value">${profile2Data?.totalCost.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                        </div>
                        <div className="metric">
                          <span className="metric-label">Gain/Loss</span>
                          <span className={`metric-value ${profile2Data?.totalGain >= 0 ? 'positive' : 'negative'}`}>
                            ${profile2Data?.totalGain.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                          </span>
                        </div>
                        <div className="metric">
                          <span className="metric-label">ROI</span>
                          <span className={`metric-value ${profile2Data?.roi >= 0 ? 'positive' : 'negative'}`}>
                            {profile2Data?.roi.toFixed(2)}%
                          </span>
                        </div>
                        <div className="metric">
                          <span className="metric-label">Holdings</span>
                          <span className="metric-value">{profile2Data?.holdingsCount}</span>
                        </div>
                      </div>
                    </div>

                    <div className="comparison-summary">
                      <h4>Summary</h4>
                      <div className="summary-item">
                        <span>Value Difference:</span>
                        <span className={profile1Data?.totalValue > profile2Data?.totalValue ? 'positive' : 'negative'}>
                          ${Math.abs((profile1Data?.totalValue || 0) - (profile2Data?.totalValue || 0)).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                          {' '}
                          {profile1Data?.totalValue > profile2Data?.totalValue ? '↑' : '↓'}
                        </span>
                      </div>
                      <div className="summary-item">
                        <span>ROI Difference:</span>
                        <span className={profile1Data?.roi > profile2Data?.roi ? 'positive' : 'negative'}>
                          {Math.abs((profile1Data?.roi || 0) - (profile2Data?.roi || 0)).toFixed(2)}%
                          {' '}
                          {profile1Data?.roi > profile2Data?.roi ? '↑' : '↓'}
                        </span>
                      </div>
                    </div>

                    <button
                      className="clear-comparison-btn"
                      onClick={() => {
                        setSelectedProfile1(null);
                        setSelectedProfile2(null);
                      }}
                    >
                      Clear Comparison
                    </button>
                  </div>
                ) : (
                  <div className="comparison-placeholder">
                    <p>Select another profile to compare</p>
                    <p className="placeholder-hint">Click on a profile from the rankings to select it</p>
                  </div>
                )}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

export default Leaderboard;

