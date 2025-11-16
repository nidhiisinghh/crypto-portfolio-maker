import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar.jsx';
import './NewsFeed.css';

function NewsFeedPage() {
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [refreshing, setRefreshing] = useState(false);
  const [filter, setFilter] = useState('all');

  const fetchNews = async (force = false) => {
    try {
      setError(null);
      if (!force) setLoading(true);
      if (force) setRefreshing(true);

      const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5001';
      const url = force ? `${API_URL}/api/news?refresh=true` : `${API_URL}/api/news`;
      const response = await fetch(url);

      if (!response.ok) {
        throw new Error(`Failed to fetch news: ${response.statusText}`);
      }

      const data = await response.json();
      if (data.articles && Array.isArray(data.articles)) {
        setArticles(data.articles);
      } else {
        throw new Error('Invalid news data format');
      }
    } catch (err) {
      console.error('News fetch error:', err);
      setError(err.message || 'Failed to load news');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchNews();
    // Refresh news every hour
    const interval = setInterval(() => fetchNews(), 3600000);
    return () => clearInterval(interval);
  }, []);

  const handleRefresh = () => {
    fetchNews(true);
  };

  const filteredArticles = articles.filter((article) => {
    if (filter === 'all') return true;
    if (filter === 'crypto') return article.category === 'crypto';
    if (filter === 'stocks') return article.category !== 'crypto';
    return true;
  });

  return (
    <div className="news-feed-page">
      <Navbar />
      
      <div className="news-feed-container">
        <div className="news-feed-header-page">
        <div className="news-feed-title-section">
          <h1><span className="news-icon">■</span> Market News & Updates</h1>
          <p className="news-subtitle">Latest crypto and stock market news from around the world</p>
          <Link to="/" className="home-btn-news">
            ← Back to Dashboard
          </Link>
        </div>          <div className="news-feed-controls">
            <div className="news-filters">
              <button
                className={`filter-btn ${filter === 'all' ? 'active' : ''}`}
                onClick={() => setFilter('all')}
              >
                All News
              </button>
              <button
                className={`filter-btn ${filter === 'crypto' ? 'active' : ''}`}
                onClick={() => setFilter('crypto')}
              >
                🪙 Crypto
              </button>
              <button
                className={`filter-btn ${filter === 'stocks' ? 'active' : ''}`}
                onClick={() => setFilter('stocks')}
              >
                📈 Stocks
              </button>
            </div>
            
            <button
              className="refresh-btn-page"
              onClick={handleRefresh}
              disabled={refreshing || loading}
              title="Refresh news"
            >
              {refreshing ? '⏳ Fetching...' : '🔄 Refresh'}
            </button>
          </div>
        </div>

        <div className="news-feed-content-page">
          {loading && !articles.length && (
            <div className="news-loading-page">
              <div className="spinner"></div>
              <p>Loading market news...</p>
            </div>
          )}

          {error && (
            <div className="news-error-page">
              <p>⚠️ {error}</p>
              <button onClick={() => fetchNews(true)} className="retry-btn-page">
                Retry
              </button>
            </div>
          )}

          {filteredArticles.length > 0 && (
            <div className="news-list-page">
              {filteredArticles.map((article, idx) => (
                <article key={idx} className="news-item-page">
                  <div className="news-item-header-page">
                    <a
                      href={article.url}
                      target="_blank"
                      rel="noreferrer"
                      className="news-link-page"
                    >
                      <h2 className="news-title-page">
                        {article.headline || article.title}
                      </h2>
                    </a>
                    <span className={`news-category-badge ${article.category || 'general'}`}>
                      {article.category || 'general'}
                    </span>
                  </div>
                  
                  <p className="news-summary-page">
                    {article.summary || 'No description available'}
                  </p>
                  
                  <div className="news-meta-page">
                    <span className="news-source-page">
                      {article.source || 'Unknown Source'}
                    </span>
                    <span className="news-time-page">
                      {article.datetime
                        ? new Date(article.datetime * 1000).toLocaleString()
                        : 'N/A'}
                    </span>
                  </div>
                </article>
              ))}
            </div>
          )}

          {!loading && filteredArticles.length === 0 && !error && (
            <div className="news-empty-page">
              <p>No {filter !== 'all' ? filter : ''} news articles available.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default NewsFeedPage;
