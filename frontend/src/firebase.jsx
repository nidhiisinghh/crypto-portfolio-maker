import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID
};

// Check if Firebase config is complete
const isFirebaseConfigured = () => {
  const hasApiKey = firebaseConfig.apiKey && 
                    firebaseConfig.apiKey !== 'your_firebase_api_key' &&
                    firebaseConfig.apiKey.trim() !== '';
  const hasAuthDomain = firebaseConfig.authDomain && 
                        firebaseConfig.authDomain.trim() !== '';
  const hasProjectId = firebaseConfig.projectId && 
                       firebaseConfig.projectId.trim() !== '';
  
  // Debug logging
  if (!hasApiKey || !hasAuthDomain || !hasProjectId) {
    console.warn('Firebase configuration check:', {
      hasApiKey: !!hasApiKey,
      hasAuthDomain: !!hasAuthDomain,
      hasProjectId: !!hasProjectId,
      apiKeyLength: firebaseConfig.apiKey?.length || 0,
      authDomainLength: firebaseConfig.authDomain?.length || 0,
      projectIdLength: firebaseConfig.projectId?.length || 0
    });
  }
  
  return hasApiKey && hasAuthDomain && hasProjectId;
};

let app;
let db;

try {
  if (isFirebaseConfigured()) {
    app = initializeApp(firebaseConfig);
    db = getFirestore(app);
    console.log('Firebase initialized successfully');
  } else {
    const missingVars = [];
    if (!firebaseConfig.apiKey || firebaseConfig.apiKey === 'your_firebase_api_key' || firebaseConfig.apiKey.trim() === '') {
      missingVars.push('VITE_FIREBASE_API_KEY');
    }
    if (!firebaseConfig.authDomain || firebaseConfig.authDomain.trim() === '') {
      missingVars.push('VITE_FIREBASE_AUTH_DOMAIN');
    }
    if (!firebaseConfig.projectId || firebaseConfig.projectId.trim() === '') {
      missingVars.push('VITE_FIREBASE_PROJECT_ID');
    }
    
    console.error('Firebase configuration is incomplete. Missing or empty variables:', missingVars);
    console.error('Please ensure you have a .env file in the frontend/ directory with all required variables.');
    console.error('After updating .env, restart your dev server (npm run dev)');
    
    // Initialize with default config to prevent errors
    app = null;
    db = null;
  }
} catch (error) {
  console.error('Error initializing Firebase:', error);
  console.error('Please check your Firebase configuration values in .env file');
  app = null;
  db = null;
}

export { db };
export default app;

