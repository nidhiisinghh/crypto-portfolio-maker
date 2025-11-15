# Firebase Setup Guide

## Quick Setup Steps

### 1. Create Firebase Project
1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Click "Add project" or select an existing project
3. Follow the setup wizard

### 2. Enable Firestore Database
1. In Firebase Console, go to **Build** > **Firestore Database**
2. Click **Create database**
3. Start in **test mode** (for development) or **production mode**
4. Select a location for your database

### 3. Get Firebase Configuration
1. Go to **Project Settings** (gear icon) > **General**
2. Scroll down to **Your apps** section
3. Click the **Web** icon (`</>`) if you haven't created a web app yet
4. Register your app with a nickname (e.g., "Crypto Stock Tracker")
5. Copy the Firebase configuration values

### 4. Update .env File
Update `frontend/.env` with your Firebase config:

```env
VITE_FIREBASE_API_KEY=your_api_key_here
VITE_FIREBASE_AUTH_DOMAIN=your_project_id.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your_project_id
VITE_FIREBASE_STORAGE_BUCKET=your_project_id.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
VITE_FIREBASE_APP_ID=your_app_id
```

### 5. Set Firestore Security Rules

Go to **Firestore Database** > **Rules** and set:

**For Development (Test Mode):**
```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /profiles/{document=**} {
      allow read, write: if true;
    }
    match /portfolio/{document=**} {
      allow read, write: if true;
    }
  }
}
```

**For Production (Recommended):**
```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /profiles/{document=**} {
      allow read, write: if request.auth != null;
    }
    match /portfolio/{document=**} {
      allow read, write: if request.auth != null;
    }
  }
}
```

### 6. Create Indexes (Optional but Recommended)
1. Go to **Firestore Database** > **Indexes**
2. Click **Create Index**

**For profiles collection:**
- Collection: `profiles`
- Fields to index:
  - `createdAt` (Descending)
- Click **Create**

**For portfolio collection:**
- Collection: `portfolio`
- Fields to index:
  - `addedAt` (Descending)
- Click **Create**

### 7. Restart Your Frontend
After updating `.env`, restart your Vite dev server:

```bash
cd frontend
npm run dev
```

## Testing Firebase Connection

1. Open your browser's developer console (F12)
2. Look for: `Firebase initialized successfully`
3. Try adding an asset to your portfolio
4. Check Firebase Console > Firestore Database to see your data

## Troubleshooting

### Error: "Firebase is not configured"
- Check that all Firebase values in `.env` are filled
- Make sure values don't contain quotes
- Restart the dev server after changing `.env`

### Error: "Permission denied"
- Check Firestore security rules
- Make sure rules allow read/write operations

### Error: "Failed to load portfolio"
- Verify Firestore is enabled in Firebase Console
- Check that the collection name is `portfolio`
- Verify your Firebase project ID matches in `.env`

## Data Structures

### Profile Data Structure

Each profile in Firestore has this structure:

```javascript
{
  name: "My Portfolio",                    // Profile name
  email: "user@example.com",              // Optional email
  createdAt: "2024-01-15T10:30:00.000Z"   // ISO timestamp
}
```

### Portfolio Data Structure

Each portfolio entry in Firestore has this structure:

```javascript
{
  profileId: "abc123...",                 // Reference to profile
  asset: "bitcoin",                        // Asset identifier
  quantity: 0.5,                           // Number of units
  purchasePrice: 45000,                    // Price per unit when purchased
  marketType: "crypto",                   // "crypto" or "stock"
  addedAt: "2024-01-15T10:30:00.000Z"     // ISO timestamp
}
```

