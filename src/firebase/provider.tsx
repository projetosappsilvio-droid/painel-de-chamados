// src/firebase/provider.tsx
'use client';
import { createContext, useContext, ReactNode } from 'react';
import { FirebaseApp } from 'firebase/app';
import { Firestore } from 'firebase/firestore';
import { Auth } from 'firebase/auth';

// The context for Firebase services.
// This allows us to access Firebase services from any component in the app.
// We are providing a default value of null for the context.
// This is because we will be initializing Firebase on the client side.
// The provider will be wrapped around the app in a Client Component.
const FirebaseContext = createContext<{
  firebaseApp: FirebaseApp | null;
  firestore: Firestore | null;
  auth: Auth | null;
}>({
  firebaseApp: null,
  firestore: null,
  auth: null,
});


// The provider for Firebase services.
// This component is responsible for providing the Firebase services to the app.
// It takes the Firebase services as props and provides them to the context.
export const FirebaseProvider = ({
  children,
  firebaseApp,
  firestore,
  auth,
}: {
  children: ReactNode;
  firebaseApp: FirebaseApp,
  firestore: Firestore,
  auth: Auth,
}) => (
  <FirebaseContext.Provider
    value={{
      firebaseApp,
      firestore,
      auth,
    }}
  >
    {children}
  </FirebaseContext.Provider>
);


// These hooks are used to access the Firebase services from the context.
// They should be used in Client Components.
export const useFirebaseApp = () => useContext(FirebaseContext)?.firebaseApp;
export const useFirestore = () => useContext(FirebaseContext)?.firestore;
export const useAuth = () => useContext(FirebaseContext)?.auth;
