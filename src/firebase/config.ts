// src/firebase/config.ts
import { FirebaseOptions } from 'firebase/app';

// This is the primary configuration object for your Firebase app.
// It is used by the initializeFirebase() function in src/firebase/index.ts.
// Your Firebase project's configuration values can be found in the Firebase console.
// At a minimum, you must provide the following values:
// - apiKey
// - authDomain
// - projectId
// - storageBucket
// - messagingSenderId
// - appId
export const firebaseConfig: FirebaseOptions = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};
