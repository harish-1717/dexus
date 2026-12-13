import { initializeApp, getApps, getApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  setPersistence,
  browserLocalPersistence,
  connectAuthEmulator,
} from 'firebase/auth';
import { getFirestore, connectFirestoreEmulator } from 'firebase/firestore';
import { getStorage, connectStorageEmulator } from 'firebase/storage';
import { getAnalytics, isSupported as isAnalyticsSupported } from 'firebase/analytics';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || 'AIzaSyDfTfrKT1BDIujD-tfuo8Qg-ptCCqC-R7k',
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || 'dexus-registration-a7f91.firebaseapp.com',
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || 'dexus-registration-a7f91',
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || 'dexus-registration-a7f91.firebasestorage.app',
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || '730838353572',
  appId: import.meta.env.VITE_FIREBASE_APP_ID || '1:730838353572:web:d88dc8c157c348ab63c831',
  measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID || 'G-F307971QTG',
};

const requiredKeys = [
  'apiKey',
  'authDomain',
  'projectId',
  'storageBucket',
  'messagingSenderId',
  'appId',
];

export const missingFirebaseKeys = requiredKeys.filter(
  (key) => !firebaseConfig[key] || String(firebaseConfig[key]).trim() === ''
);

export const isFirebaseConfigured = missingFirebaseKeys.length === 0;

let app = null;
let auth = null;
let googleProvider = null;
let db = null;
let storage = null;
let analytics = null;
let emulatorsConnected = false;

if (isFirebaseConfigured) {
  app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);
  auth = getAuth(app);
  setPersistence(auth, browserLocalPersistence).catch(() => {
    // Fallback to default SDK persistence if storage restricted
  });
  googleProvider = new GoogleAuthProvider();
  googleProvider.setCustomParameters({ prompt: 'select_account' });
  db = getFirestore(app);
  storage = getStorage(app);

  if (typeof window !== 'undefined' && firebaseConfig.measurementId) {
    isAnalyticsSupported()
      .then((supported) => {
        if (supported) {
          analytics = getAnalytics(app);
        }
      })
      .catch(() => {
        // Analytics optional; ignore in restricted environments
      });
  }

  if (import.meta.env.VITE_USE_FIREBASE_EMULATORS === 'true' && !emulatorsConnected) {
    try {
      connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true });
      connectFirestoreEmulator(db, '127.0.0.1', 8080);
      connectStorageEmulator(storage, '127.0.0.1', 9199);
      emulatorsConnected = true;
    } catch {
      // Ignore already-connected HMR calls
    }
  }
}

export { app, auth, googleProvider, db, storage, analytics };
