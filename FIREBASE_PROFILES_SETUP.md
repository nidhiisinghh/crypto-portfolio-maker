# Firebase Profiles Setup - Quick Guide

## ✅ Profiles are Already Configured!

The code is already set up to save profiles to Firebase. Here's what you need to ensure:

## 1. Firebase Configuration

Make sure you have a `.env` file in the `frontend/` directory with:

```env
VITE_FIREBASE_API_KEY=your_api_key_here
VITE_FIREBASE_AUTH_DOMAIN=your_project_id.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your_project_id
VITE_FIREBASE_STORAGE_BUCKET=your_project_id.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
VITE_FIREBASE_APP_ID=your_app_id
```

## 2. Firestore Security Rules

**IMPORTANT**: Update your Firestore rules to include the `profiles` collection!

Go to Firebase Console > Firestore Database > Rules and use:

### For Development (Test Mode):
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

### For Production:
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

## 3. Create Firestore Indexes

1. Go to Firebase Console > Firestore Database > Indexes
2. Click "Create Index"

**For profiles:**
- Collection ID: `profiles`
- Fields: `createdAt` (Descending)
- Click "Create"

**For portfolio:**
- Collection ID: `portfolio`  
- Fields: `addedAt` (Descending)
- Click "Create"

## 4. How to Add a Profile

1. Click the **"+ Add Profile"** button in the navbar
2. Fill in:
   - **Profile Name** (required)
   - **Email** (optional)
   - Optionally add an initial asset
3. Click **"Create Profile"**
4. The profile will be saved to Firebase automatically!

## 5. Verify Profiles are Saved

1. Go to Firebase Console > Firestore Database
2. You should see a `profiles` collection
3. Each profile document will have:
   - `name`: Profile name
   - `email`: Email (if provided)
   - `createdAt`: Timestamp

## 6. Troubleshooting

### "Firebase is not configured"
- Check that your `.env` file exists in `frontend/` directory
- Verify all Firebase values are filled (no empty values)
- Restart your dev server: `npm run dev`

### "Permission denied" when creating profile
- Check Firestore security rules include `profiles` collection
- Make sure rules allow `read, write: if true` (for test mode)
- Click "Publish" after updating rules

### Profile not showing up
- Check browser console for errors
- Verify Firestore is enabled in Firebase Console
- Check that the `profiles` collection exists in Firestore
- Refresh the page

### Profile created but not visible
- The Navbar component listens for real-time updates
- If profiles don't appear, check:
  1. Firestore rules allow reading from `profiles`
  2. The `createdAt` field is indexed (for ordering)
  3. Browser console for Firebase errors

## 7. Testing

1. Open browser console (F12)
2. Look for: `Firebase initialized successfully`
3. Create a profile using the "+ Add Profile" button
4. Check console for: `Profile created successfully with ID: ...`
5. Verify in Firebase Console that the profile appears in Firestore

## Profile Features

- ✅ Create profiles with name and optional email
- ✅ Add initial asset when creating profile
- ✅ Real-time updates (profiles appear immediately)
- ✅ Delete profiles (also deletes associated portfolio items)
- ✅ Automatic profile selection when created
- ✅ Profile dropdown in navbar

## Data Structure

Each profile in Firestore:
```javascript
{
  name: "My Portfolio",
  email: "user@example.com",  // or null
  createdAt: "2024-01-15T10:30:00.000Z"
}
```

Each portfolio item:
```javascript
{
  profileId: "profile_doc_id",
  asset: "bitcoin",
  quantity: 0.5,
  purchasePrice: 45000,
  marketType: "crypto",
  addedAt: "2024-01-15T10:30:00.000Z"
}
```


