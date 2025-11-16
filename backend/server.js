const express = require('express');
const cors = require('cors');
const axios = require('axios');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5001;

app.use(cors());
app.use(express.json());

const fs = require('fs');
const path = require('path');
const cron = require('node-cron');

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ status: 'ok', message: 'Server is running' });
});

// CoinGecko API endpoints
const COINGECKO_BASE_URL = 'https://api.coingecko.com/api/v3';

// Alpha Vantage API proxy endpoints
app.get('/api/crypto', async (req, res) => {
  try {
    const { ids } = req.query;
    const idsParam = ids || 'bitcoin,ethereum,cardano,solana';
    
    const response = await axios.get(`${COINGECKO_BASE_URL}/simple/price`, {
      params: {
        ids: idsParam,
        vs_currencies: 'usd',
        include_24hr_change: true,
        include_market_cap: true
      }
    });
    
    res.json(response.data);
  } catch (error) {
    console.error('Crypto API error:', error.message);
    res.status(500).json({ 
      error: 'Failed to fetch crypto data',
      message: error.response?.data?.error || error.message 
    });
  }
});

app.get('/api/crypto/history', async (req, res) => {
  try {
    const { id, days } = req.query;
    const daysParam = days || '90';
    
    const response = await axios.get(`${COINGECKO_BASE_URL}/coins/${id}/market_chart`, {
      params: {
        vs_currency: 'usd',
        days: daysParam,
        interval: 'daily'
      }
    });
    
    res.json(response.data);
  } catch (error) {
    console.error('Crypto history API error:', error.message);
    res.status(500).json({ error: 'Failed to fetch crypto history' });
  }
});

app.get('/api/stock', async (req, res) => {
  try {
    const { symbol } = req.query;
    
    if (!symbol) {
      return res.status(400).json({ error: 'Symbol parameter is required' });
    }
    
    if (!process.env.ALPHA_VANTAGE_API_KEY) {
      return res.status(500).json({ error: 'Alpha Vantage API key not configured' });
    }
    
    const response = await axios.get('https://www.alphavantage.co/query', {
      params: {
        function: 'GLOBAL_QUOTE',
        symbol: symbol.toUpperCase(),
        apikey: process.env.ALPHA_VANTAGE_API_KEY
      }
    });
    
    if (response.data['Error Message'] || response.data['Note']) {
      return res.status(400).json({ error: response.data['Error Message'] || 'API rate limit exceeded' });
    }
    
    res.json(response.data);
  } catch (error) {
    console.error('Stock API error:', error.message);
    res.status(500).json({ 
      error: 'Failed to fetch stock data',
      message: error.response?.data?.error || error.message 
    });
  }
});

app.get('/api/stock/history', async (req, res) => {
  try {
    const { symbol } = req.query;
    
    if (!symbol) {
      return res.status(400).json({ error: 'Symbol parameter is required' });
    }
    
    if (!process.env.ALPHA_VANTAGE_API_KEY) {
      return res.status(500).json({ error: 'Alpha Vantage API key not configured' });
    }
    
    const response = await axios.get('https://www.alphavantage.co/query', {
      params: {
        function: 'TIME_SERIES_DAILY',
        symbol: symbol.toUpperCase(),
        apikey: process.env.ALPHA_VANTAGE_API_KEY,
        outputsize: 'full'
      }
    });
    
    if (response.data['Error Message'] || response.data['Note']) {
      return res.status(400).json({ error: response.data['Error Message'] || 'API rate limit exceeded' });
    }
    
    res.json(response.data);
  } catch (error) {
    console.error('Stock history API error:', error.message);
    res.status(500).json({ error: 'Failed to fetch stock history' });
  }
});

// Finnhub news caching
const FINNHUB_BASE = 'https://finnhub.io/api/v1';
const CACHE_PATH = path.join(__dirname, 'cachedNews.json');

async function fetchAndCacheNews() {
  if (!process.env.FINNHUB_KEY) {
    throw new Error('FINNHUB_KEY not configured');
  }

  // Fetch crypto-specific and general news, then merge and dedupe
  const categories = ['crypto', 'general'];
  const all = [];

  for (const cat of categories) {
    try {
      const resp = await axios.get(`${FINNHUB_BASE}/news`, {
        params: {
          category: cat,
          token: process.env.FINNHUB_KEY
        }
      });
      if (Array.isArray(resp.data)) {
        all.push(...resp.data);
      }
    } catch (err) {
      console.error(`Error fetching Finnhub ${cat} news:`, err.message);
    }
  }

  // Dedupe by url
  const seen = new Set();
  const deduped = all
    .filter(item => item && item.url)
    .filter(item => {
      if (seen.has(item.url)) return false;
      seen.add(item.url);
      return true;
    })
    .sort((a, b) => (b.datetime || 0) - (a.datetime || 0));

  const payload = { fetchedAt: Date.now(), articles: deduped };
  fs.writeFileSync(CACHE_PATH, JSON.stringify(payload, null, 2), 'utf8');
  return payload;
}

// Route to serve cached news; supports ?refresh=true to force fetch
app.get('/api/news', async (req, res) => {
  try {
    const force = req.query.refresh === 'true';

    if (force) {
      const fresh = await fetchAndCacheNews();
      return res.json(fresh);
    }

    if (fs.existsSync(CACHE_PATH)) {
      const raw = fs.readFileSync(CACHE_PATH, 'utf8');
      const parsed = JSON.parse(raw);
      return res.json(parsed);
    }

    // If no cache, fetch now
    const fresh = await fetchAndCacheNews();
    res.json(fresh);
  } catch (err) {
    console.error('News endpoint error:', err.message);
    res.status(500).json({ error: err.message });
  }
});

// Schedule a daily job at 07:00 UTC to refresh news cache
// Cron uses server's local timezone by default; this runs at 07:00 server time.
cron.schedule('0 7 * * *', () => {
  console.log('Running scheduled news fetch...');
  fetchAndCacheNews().then(() => console.log('News cache updated')).catch(err => console.error('Scheduled fetch failed:', err.message));
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
}).on('error', (err) => {
  if (err.code === 'EADDRINUSE') {
    console.error(`Port ${PORT} is already in use. Please either:`);
    console.error(`1. Kill the process using port ${PORT}: lsof -ti:${PORT} | xargs kill -9`);
    console.error(`2. Change the PORT in your .env file`);
    process.exit(1);
  } else {
    throw err;
  }
});

