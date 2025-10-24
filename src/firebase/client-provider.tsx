
'use client';

import React, { useMemo, type ReactNode, useEffect, useState } from 'react';
import { FirebaseProvider } from '@/firebase/provider';
import { initializeFirebase, useAuth } from '@/firebase';
import { onAuthStateChanged, signInAnonymously, type User } from 'firebase/auth';
import { Loader2 } from 'lucide-react';

interface FirebaseClientProviderProps {
  children: ReactNode;
}

// A new component to handle the anonymous login logic and delay rendering
function AuthHandler({ children }: { children: ReactNode }) {
  const auth = useAuth();
  const [isSigningIn, setIsSigningIn] = useState(true);
  const [authInitialized, setAuthInitialized] = useState(false);

  useEffect(() => {
    if (!auth) {
        // This case should ideally not happen if FirebaseProvider is set up correctly
        setIsSigningIn(false);
        setAuthInitialized(true);
        return;
    };

    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (user) {
        // User is signed in.
        setIsSigningIn(false);
      } else {
        // No user is signed in, attempt anonymous sign in.
        signInAnonymously(auth).catch((error) => {
          console.error("Anonymous sign-in failed:", error);
          // Still need to stop loading, even if sign-in fails.
          setIsSigningIn(false);
        });
      }
      setAuthInitialized(true);
    });

    // Cleanup subscription on unmount
    return () => unsubscribe();
  }, [auth]);

  // While signing in, show a global loading indicator.
  // This prevents any child components from attempting to fetch data.
  if (isSigningIn || !authInitialized) {
    return (
      <div className="flex min-h-screen w-full items-center justify-center bg-background">
        <div className="flex items-center gap-2 text-lg text-muted-foreground">
          <Loader2 className="h-6 w-6 animate-spin text-primary" />
          <span>Conectando ao sistema...</span>
        </div>
      </div>
    );
  }

  // Once sign-in is complete, render the actual application.
  return <>{children}</>;
}


export function FirebaseClientProvider({ children }: FirebaseClientProviderProps) {
  const firebaseServices = useMemo(() => {
    // Initialize Firebase on the client-side, once per component mount.
    return initializeFirebase();
  }, []); // The empty dependency array ensures this runs only once

  return (
    <FirebaseProvider
      firebaseApp={firebaseServices.firebaseApp}
      auth={firebaseServices.auth}
      firestore={firebaseServices.firestore}
    >
      <AuthHandler>
        {children}
      </AuthHandler>
    </FirebaseProvider>
  );
}
