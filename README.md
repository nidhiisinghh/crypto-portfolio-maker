# Crypto & Stock Market Tracker

A modern web application for tracking cryptocurrency and stock market prices with real-time data, interactive charts, and portfolio management.

## Features

- 🪙 **Cryptocurrency Tracking**: Real-time prices for Bitcoin, Ethereum, Cardano, Solana, and more
- 📊 **Stock Market Tracking**: Real-time prices for major stocks (AAPL, GOOGL, MSFT, etc.)
- 📈 **Interactive Charts**: Plotly.js charts with moving averages (7-day, 30-day, 90-day)
- 💼 **Portfolio Management**: Create and manage a virtual portfolio stored in Firebase
- 📱 **Modern UI**: Dark theme with glass-like cards and smooth animations
- 🔄 **Real-time Updates**: Automatic price updates every 30 seconds

## Tech Stack

- **Frontend**: React (Vite), Plotly.js, Firebase
- **Backend**: Node.js, Express
- **APIs**: CoinGecko API (cryptocurrency), Alpha Vantage API (stocks)
- **Database**: Firebase Firestore

## Prerequisites

- Node.js (v14 or higher)
- npm or yarn
- Firebase account
- Alpha Vantage API key (free tier available)

## Setup Instructions

### 1. Clone and Install Dependencies

```bash
# Install backend dependencies
cd backend
npm install

# Install frontend dependencies
cd ../frontend
npm install
```

### 2. Firebase Setup

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Create a new project
3. Enable Firestore Database
4. Go to Project Settings > General
5. Copy your Firebase configuration values

### 3. Alpha Vantage API Key

1. Go to [Alpha Vantage](https://www.alphavantage.co/support/#api-key)
2. Get your free API key
3. Note: Free tier has rate limits (5 API calls per minute)

### 4. Environment Variables

#### Backend (.env)

Create a `.env` file in the `backend` directory:

```env
PORT=5001
ALPHA_VANTAGE_API_KEY=your_alpha_vantage_api_key_here
```

**Note:** Port 5000 is often used by macOS system services (like ControlCenter), so we use port 5001 to avoid conflicts.

#### Frontend (.env)

Create a `.env` file in the `frontend` directory:

```env
VITE_FIREBASE_API_KEY=your_firebase_api_key
VITE_FIREBASE_AUTH_DOMAIN=your_firebase_auth_domain
VITE_FIREBASE_PROJECT_ID=your_firebase_project_id
VITE_FIREBASE_STORAGE_BUCKET=your_firebase_storage_bucket
VITE_FIREBASE_MESSAGING_SENDER_ID=your_firebase_messaging_sender_id
VITE_FIREBASE_APP_ID=your_firebase_app_id
VITE_API_URL=http://localhost:5001
```

### 5. Enable Firebase Authentication

1. In Firebase Console, go to **Build** > **Authentication**
2. Click **Get Started**
3. Enable **Email/Password** provider
4. Click **Save**

### 6. Firebase Firestore Rules

In Firebase Console, go to Firestore Database > Rules and set:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /portfolio/{document=**} {
      // Users can only read/write their own portfolio
      allow read, write: if request.auth != null && request.auth.uid == resource.data.userId;
      // Users can create new portfolio entries with their own userId
      allow create: if request.auth != null && request.auth.uid == request.resource.data.userId;
    }
  }
}
```

### 7. Create Firestore Index

1. Go to **Firestore Database** > **Indexes**
2. Click **Create Index**
3. Collection: `portfolio`
4. Fields to index:
   - `userId` (Ascending)
   - `addedAt` (Descending)
5. Click **Create**

**Note**: The index is required for the portfolio query that filters by userId and orders by addedAt.

### 8. Run the Application

#### Start Backend Server

```bash
cd backend
npm start
# or for development with auto-reload
npm run dev
```

The backend will run on `http://localhost:5001` (Note: Port 5000 is often used by macOS system services, so we use 5001)

#### Start Frontend

```bash
cd frontend
npm run dev
```

The frontend will run on `http://localhost:3000`

## Project Structure

```
hackathom/
├── backend/
│   ├── server.js          # Express server with API routes
│   ├── package.json
│   └── .env               # Backend environment variables
├── frontend/
│   ├── index.html                   # Vite entry HTML
│   ├── vite.config.js               # Vite configuration
│   ├── src/
│   │   ├── components/
│   │   │   ├── MarketSelector.jsx   # Market type and asset selection
│   │   │   ├── PriceTicker.jsx      # Real-time price display
│   │   │   ├── ChartPanel.jsx       # Plotly.js charts with MAs
│   │   │   └── PortfolioPanel.jsx   # Portfolio management
│   │   ├── App.jsx                  # Main app component
│   │   ├── App.css                  # App styles
│   │   ├── firebase.jsx             # Firebase configuration
│   │   ├── main.jsx                 # React entry point
│   │   └── index.css                # Global styles
│   ├── package.json
│   └── .env                         # Frontend environment variables
└── README.md
```

## API Endpoints

### Backend Routes

- `GET /api/crypto` - Get current cryptocurrency prices
  - Query params: `ids` (comma-separated, e.g., "bitcoin,ethereum")
  
- `GET /api/crypto/history` - Get cryptocurrency historical data
  - Query params: `id` (e.g., "bitcoin"), `days` (default: 90)
  
- `GET /api/stock` - Get current stock price
  - Query params: `symbol` (e.g., "AAPL")
  
- `GET /api/stock/history` - Get stock historical data
  - Query params: `symbol` (e.g., "AAPL")

## Usage

1. **Select Market Type**: Choose between Cryptocurrency or Stock Market
2. **Select Asset**: Click on an asset to view its data
3. **View Price**: See real-time price and 24h change
4. **Analyze Chart**: View price history with moving averages
5. **Manage Portfolio**: Add assets to your portfolio with purchase price and quantity
6. **Track Growth**: Monitor your portfolio's total value and gain/loss

## Notes

- CoinGecko API is free and doesn't require an API key
- Alpha Vantage free tier has rate limits (5 calls/minute, 500 calls/day)
- Portfolio data is stored in Firebase Firestore
- Price data refreshes automatically every 30 seconds

## Troubleshooting

### Backend Issues
- Ensure the backend server is running on port 5000
- Check that your Alpha Vantage API key is valid
- Verify CORS is enabled (already configured)

### Frontend Issues
- Ensure Firebase configuration is correct
- Check that Firestore is enabled in Firebase Console
- Verify the API URL in `.env` matches your backend URL

### Chart Not Loading
- Check browser console for errors
- Verify API endpoints are accessible
- Ensure sufficient historical data is available

## License

This project is open source and available for educational purposes.

