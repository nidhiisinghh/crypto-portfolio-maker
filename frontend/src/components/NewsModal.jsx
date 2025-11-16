import React, { useEffect, useState } from 'react';
import './NewsModal.css';

function NewsModal({ isOpen, onClose }) {
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [refreshing, setRefreshing] = useState(false);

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
        setArticles(data.articles.slice(0, 20)); // Show top 20 articles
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
    if (isOpen) {
      fetchNews();
    }
  }, [isOpen]);

  const handleRefresh = () => {
    fetchNews(true);
  };

  if (!isOpen) return null;

  return (
    <>
      <div className="news-modal-overlay" onClick={onClose}></div>
      <div className="news-modal">
        <div className="news-modal-header">
          <h2>📰 Market News</h2>
          <button
            className="news-modal-close"
            onClick={onClose}
            aria-label="Close news"
          >
            ✕
          </button>
        </div>

        <div className="news-modal-toolbar">
          <button
            className="refresh-btn-modal"
            onClick={handleRefresh}
            disabled={refreshing || loading}
            title="Refresh news"
          >
            {refreshing ? '⏳ Fetching...' : '🔄 Refresh'}
          </button>
        </div>

        <div className="news-modal-content">
          {loading && !articles.length && (
            <div className="news-loading">Loading market news...</div>
          )}

          {error && (
            <div className="news-error">
              <p>⚠️ {error}</p>
              <button onClick={() => fetchNews(true)} className="retry-btn-modal">
                Retry
              </button>
            </div>
          )}

          {articles.length > 0 && (
            <div className="news-list-modal">
              {articles.map((article, idx) => (
                <article key={idx} className="news-item-modal">
                  <a
                    href={article.url}
                    target="_blank"
                    rel="noreferrer"
                    className="news-link-modal"
                  >
                    <h3 className="news-title-modal">
                      {article.headline || article.title}
                    </h3>
                  </a>
                  <p className="news-summary-modal">
                    {article.summary || 'No description available'}
                  </p>
                  <div className="news-meta-modal">
                    <span className="news-source-modal">
                      {article.source || 'Unknown'}
                    </span>
                    <span className="news-time-modal">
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
      </div>
    </>
  );
}

export default NewsModal;
