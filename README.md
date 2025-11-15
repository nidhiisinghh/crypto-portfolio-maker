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

#+ Crypto & Stock Market Tracker

A modern web application for tracking cryptocurrency and stock market prices with interactive charts, portfolio management, and a polished dark UI.

---

## Quick links
- Frontend: `frontend/`
- Backend: `backend/`
- Docs: `API_SETUP.md`, `FIREBASE_SETUP.md`, `FIREBASE_PROFILES_SETUP.md`, `TROUBLESHOOTING.md`

---

## Features

- Cryptocurrency tracking (CoinGecko) and stock tracking (Alpha Vantage / Finnhub)
- Historical charts with moving averages
- Portfolio management stored in Firebase Firestore
- Inline quick-add with automatic price quick-fill
- Improved UI: centralized theme variables, consistent card/form styles
- Inline error handling (no intrusive alert popups)

---

## Tech stack

- Frontend: React (Vite), plain CSS per component, Plotly (charts)
- Backend: Node.js + Express (proxying 3rd-party APIs)
- Database: Firebase Firestore (profiles + portfolio)
- APIs: CoinGecko (crypto), Alpha Vantage / Finnhub / NewsAPI (optional)

---

## Prerequisites

- Node.js (v16+ recommended)
- npm (or yarn)
- Firebase project with Firestore enabled
- (Optional) API keys: `ALPHA_VANTAGE_API_KEY`, `FINNHUB_API_KEY`, `NEWSAPI_KEY`

---

## Setup — Local development

1. Clone the repo and open the project root:

```bash
cd /Users/nidhisingh/Desktop/crypts\&stocks
```

2. Install dependencies

```bash
# backend
cd backend && npm install

# frontend
cd ../frontend && npm install
```

Note for Apple Silicon users: if you hit native dependency / rollup errors, remove `node_modules` and lockfiles then reinstall:

```bash
cd frontend
rm -rf node_modules package-lock.json
npm install
```

3. Environment variables

- Backend: create `backend/.env` and add at minimum:

```ini
PORT=5001
ALPHA_VANTAGE_API_KEY=your_alpha_vantage_key
# Optional for news/stock: FINNHUB_API_KEY=your_finnhub_key
# Optional: NEWSAPI_KEY=your_newsapi_key
```

- Frontend: create `frontend/.env` with your Firebase config + API URL:

```ini
VITE_FIREBASE_API_KEY=...
VITE_FIREBASE_AUTH_DOMAIN=...
VITE_FIREBASE_PROJECT_ID=...
VITE_FIREBASE_STORAGE_BUCKET=...
VITE_FIREBASE_MESSAGING_SENDER_ID=...
VITE_FIREBASE_APP_ID=...
VITE_API_URL=http://localhost:5001
```

Important: do NOT commit `.env` files to Git.

4. Start servers

```bash
# backend (from project root)
cd backend && npm run dev

# frontend (in a new terminal)
cd frontend && npm run dev
```

Frontend will typically run on `http://localhost:3000` (or the next available port such as `3001`). Backend runs on `http://localhost:5001`.

---

## Backend API (summary)

- `GET /api/crypto?ids=bitcoin,ethereum` — current crypto prices (CoinGecko)
- `GET /api/crypto/history?id=bitcoin&days=90` — crypto historical data
- `GET /api/stock?symbol=AAPL` — current stock price
- `GET /api/stock/history?symbol=AAPL&range=90` — stock historical data

See `API_SETUP.md` for more details.

---

## Optional: News feed integration

We recommend a backend proxy that aggregates CoinGecko status updates (crypto) and a news provider (Finnhub / NewsAPI) for stocks. Add these env vars if you want news:

- `FINNHUB_API_KEY`
- `NEWSAPI_KEY`

You can implement a `/api/news?market=crypto&symbol=bitcoin` backend route that caches results (5–15 minutes) and returns normalized items for the frontend.

---

## UI & Styling notes

- Theme variables are defined in `frontend/src/index.css` under `:root` (colors, radii, shadows).
- Shared utilities: `.u-card`, `.u-form-input`, `.u-btn-primary` are available in `index.css`.
- Recent improvements: removed browser `alert()` usage, sidebar fixed (z-index), replaced free-text asset inputs with dropdowns, added Quick Fill price behavior.

---

## Common tasks

- Run frontend dev server: `cd frontend && npm run dev`
- Run backend dev server: `cd backend && npm run dev`
- Build frontend for production: `cd frontend && npm run build`

If you accidentally commit secrets (e.g. `.env`), rotate keys and remove them from history using `git rm --cached` and force-push only when necessary.

---

## Troubleshooting

- If Vite reports a native module error on macOS M1/M2: remove `node_modules` and `package-lock.json` and reinstall (see above).
- If Firebase reads/writes fail: confirm Firestore rules, and that `VITE_FIREBASE_*` values are correct.
- Check browser console and server logs for errors — recent troubleshooting notes are in `TROUBLESHOOTING.md`.

---

## Contributing

- Fork the repo, create a branch (e.g. `feature/news-panel`), make changes, and open a PR. Follow the code style in existing files.
- Keep secrets out of git. Add `.env` to `.gitignore`.

---

## License & Attribution

This project is provided for educational purposes.

---

If you'd like, I can also:

- Add a `NewsPanel` component + backend proxy (fully wired) — I can implement that now.
- Create a polished `CONTRIBUTING.md` and a minimal `CODE_OF_CONDUCT.md`.

Enjoy — tell me what to implement next.
5. **Manage Portfolio**: Add assets to your portfolio with purchase price and quantity

