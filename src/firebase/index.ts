// src/firebase/index.ts
import { initializeApp, getApps, FirebaseApp } from 'firebase/app';
import { getAuth, Auth } from 'firebase/auth';
import { getFirestore, Firestore } from 'firebase/firestore';

import { firebaseConfig } from './config';
import { useCollection } from './firestore/use-collection';
import { useDoc } from './firestore/use-doc';
import {
  FirebaseProvider,
  FirebaseClientProvider,
  useFirebaseApp,
  useFirestore,
  useAuth,
} from './provider';
import { useUser } from './auth/use-user';


// Initializes and returns a Firebase app instance.
// It checks if an app is already initialized to prevent re-initialization.
// It also sets up and returns Firestore and Auth instances.
export const initializeFirebase = (): {
  firebaseApp: FirebaseApp,
  firestore: Firestore,
  auth: Auth,
} => {
  const apps = getApps();
  const firebaseApp = apps.length
    ? apps[0]
    : initializeApp(firebaseConfig);
  const firestore = getFirestore(firebaseApp);
  const auth = getAuth(firebaseApp);
  return { firebaseApp, firestore, auth };
};

// The useFirebase hook is a convenience hook for accessing Firebase services.
// It is a wrapper around the useFirebaseApp, useFirestore, and useAuth hooks.
// It is useful for components that need access to multiple Firebase services.
export const useFirebase = () => {
  const firebaseApp = useFirebaseApp();
  const firestore = useFirestore();
  const auth = useAuth();
  return { firebaseApp, firestore, auth };
};

export {
  FirebaseProvider,
  FirebaseClientProvider,
  useCollection,
  useDoc,
  useUser,
  useFirebaseApp,
  useFirestore,
  useAuth,
};
