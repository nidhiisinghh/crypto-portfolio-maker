import React, { useEffect, useState } from 'react';
import './NewsFeed.css';

function NewsFeed() {
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [refreshing, setRefreshing] = useState(false);

  const fetchNews = async (force = false) => {
    try {
      setError(null);
      const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5001';
      const url = force ? `${API_URL}/api/news?refresh=true` : `${API_URL}/api/news`;
      const response = await fetch(url);

      if (!response.ok) {
        throw new Error(`Failed to fetch news: ${response.statusText}`);
      }

      const data = await response.json();
      if (data.articles && Array.isArray(data.articles)) {
        setArticles(data.articles.slice(0, 10)); // Show top 10 articles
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
    setRefreshing(true);
    fetchNews(true);
  };

  return (
    <div className="news-feed">
      <div className="news-header">
        <h3>📰 Market News</h3>
        <button
          className="refresh-btn"
          onClick={handleRefresh}
          disabled={refreshing || loading}
          title="Force refresh news"
        >
          {refreshing ? '⏳ Fetching...' : '🔄 Refresh'}
        </button>
      </div>

      {loading && !articles.length && (
        <div className="news-loading">Loading market news...</div>
      )}

      {error && (
        <div className="news-error">
          <p>⚠️ {error}</p>
          <button onClick={() => fetchNews(true)} className="retry-btn">
            Retry
          </button>
        </div>
      )}

      {articles.length > 0 && (
        <div className="news-list">
          {articles.map((article, idx) => (
            <article key={idx} className="news-item">
              <a
                href={article.url}
                target="_blank"
                rel="noreferrer"
                className="news-link"
              >
                <h4 className="news-title">{article.headline || article.title}</h4>
              </a>
              <p className="news-summary">{article.summary || 'No description available'}</p>
              <div className="news-meta">
                <span className="news-source">{article.source || 'Unknown'}</span>
                <span className="news-time">
                  {article.datetime
                    ? new Date(article.datetime * 1000).toLocaleString()
                    : 'N/A'}
                </span>
              </div>
            </article>
          ))}
        </div>
      )}

      {!loading && articles.length === 0 && !error && (
        <div className="news-empty">No news articles available.</div>
      )}
    </div>
  );
}

export default NewsFeed;
