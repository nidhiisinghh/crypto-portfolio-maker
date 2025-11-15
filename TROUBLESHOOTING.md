# Troubleshooting Guide

## Common Issues and Solutions

### 1. ERR_BLOCKED_BY_CLIENT (Firebase Connection Errors)

**Problem:** You see errors like:
```
Failed to load resource: net::ERR_BLOCKED_BY_CLIENT
firestore.googleapis.com/google.firestore.v1.Firestore/Listen/channel
```

**Cause:** Browser extensions (ad blockers, privacy tools) are blocking Firebase requests.

**Solutions:**

#### Option A: Disable Extensions for This Site
1. **Chrome/Edge:**
   - Click the extension icon in the toolbar
   - Find your ad blocker (uBlock Origin, AdBlock, etc.)
   - Click "Don't run on this site" or add an exception

2. **Firefox:**
   - Click the extension icon
   - Disable ad blocker for this site
   - Or go to `about:preferences#privacy` and add exception

3. **Safari:**
   - Safari > Settings > Extensions
   - Disable ad blockers for this site

#### Option B: Use Incognito/Private Mode
- Open the app in incognito/private mode (extensions are usually disabled)
- Chrome: `Ctrl+Shift+N` (Windows) or `Cmd+Shift+N` (Mac)
- Firefox: `Ctrl+Shift+P` (Windows) or `Cmd+Shift+P` (Mac)
- Safari: `Cmd+Shift+N`

#### Option C: Whitelist Firebase Domains
Add these to your ad blocker's whitelist:
- `firestore.googleapis.com`
- `firebase.googleapis.com`
- `*.googleapis.com`

#### Option D: Use a Different Browser
Try the app in a browser without ad blockers installed.

### 2. 500 Internal Server Error When Fetching Prices

**Problem:** Error when trying to get price for assets like "AAPL"

**Cause:** The asset type (crypto vs stock) is not correctly identified.

**Solution:** 
- Make sure when adding assets, you're in the correct market type (Crypto or Stock)
- The app now auto-detects asset type, but ensure `marketType` is saved correctly
- For stocks, use symbols like: AAPL, GOOGL, MSFT
- For crypto, use IDs like: bitcoin, ethereum, cardano

### 3. Portfolio Not Loading

**Possible Causes:**

1. **Firebase Not Configured:**
   - Check that all Firebase values in `.env` are filled
   - Restart dev server after changing `.env`

2. **Firestore Not Enabled:**
   - Go to Firebase Console
   - Enable Firestore Database
   - Set security rules (see README)

3. **Browser Blocking:**
   - See solution #1 above

### 4. Prices Not Updating

**Possible Causes:**

1. **Backend Not Running:**
   - Make sure backend server is running on port 5001
   - Check `http://localhost:5001/api/crypto?ids=bitcoin` in browser

2. **API Rate Limits:**
   - Alpha Vantage free tier: 5 calls/minute, 500 calls/day
   - CoinGecko: Usually no limits for basic usage
   - Wait a few minutes and try again

3. **Network Issues:**
   - Check internet connection
   - Check browser console for CORS errors

### 5. Assets Not Saving to Portfolio

**Check:**
1. Firebase is configured correctly
2. Firestore security rules allow write operations
3. Browser extensions aren't blocking Firebase
4. Check browser console for specific error messages

### 6. Port Already in Use

**Problem:** `Error: listen EADDRINUSE: address already in use :::5001`

**Solution:**
```bash
# Kill process on port 5001
lsof -ti:5001 | xargs kill -9

# Or use the helper script
cd backend
./kill-port.sh
```

### 7. Environment Variables Not Loading

**Problem:** Firebase/API not working, values seem wrong

**Solution:**
1. Make sure `.env` file is in the correct location:
   - `frontend/.env` for frontend
   - `backend/.env` for backend
2. Restart dev server after changing `.env`
3. For Vite, variables must start with `VITE_`
4. Don't use quotes around values in `.env`

## Getting Help

If you're still experiencing issues:

1. Check browser console (F12) for detailed error messages
2. Check backend terminal for server errors
3. Verify all environment variables are set correctly
4. Ensure Firebase project is set up correctly
5. Try in incognito mode to rule out extension issues

## Quick Checklist

- [ ] Backend server running on port 5001
- [ ] Frontend dev server running on port 3000
- [ ] Firebase credentials in `frontend/.env`
- [ ] Alpha Vantage API key in `backend/.env`
- [ ] Firestore enabled in Firebase Console
- [ ] Firestore security rules set correctly
- [ ] No browser extensions blocking Firebase
- [ ] Internet connection working





