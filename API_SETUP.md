# API Setup Guide

## Quick Start

### 1. Start the Backend Server

The backend server must be running for the API to work. To start it:

```bash
cd backend
npm install  # Only needed first time
npm start
```

Or for development with auto-reload:

```bash
npm run dev
```

The server will run on **port 5001** (http://localhost:5001)

### 2. Verify Server is Running

Once started, you should see:
```
Server running on port 5001
```

You can also test the health endpoint:
```bash
curl http://localhost:5001/health
```

### 3. Stock API Key (Optional but Recommended)

For stock market data, you need an Alpha Vantage API key:

1. Get a free API key from [Alpha Vantage](https://www.alphavantage.co/support/#api-key)
2. Create a `.env` file in the `backend` directory:
```env
ALPHA_VANTAGE_API_KEY=your_api_key_here
PORT=5001
```

**Note**: Crypto data works without any API key (uses CoinGecko free API).

## Troubleshooting

### "Cannot connect to backend server"
- Make sure the backend server is running
- Check if port 5001 is available
- Verify the server started successfully

### "Alpha Vantage API key not configured"
- Stock data requires an API key
- Add it to `backend/.env` file
- Restart the backend server after adding the key

### Port Already in Use
If you see "Port 5001 is already in use":
```bash
# Kill the process using port 5001
lsof -ti:5001 | xargs kill -9
```

Or change the port in `backend/.env`:
```env
PORT=5002
```

And update `frontend/.env`:
```env
VITE_API_URL=http://localhost:5002
```

## API Endpoints

- `GET /health` - Health check
- `GET /api/crypto?ids=bitcoin` - Get crypto prices
- `GET /api/crypto/history?id=bitcoin&days=90` - Get crypto history
- `GET /api/stock?symbol=AAPL` - Get stock price (requires API key)
- `GET /api/stock/history?symbol=AAPL` - Get stock history (requires API key)

