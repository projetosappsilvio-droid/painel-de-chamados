'use client';

import React, { useMemo, type ReactNode, useEffect, useState } from 'react';
import { FirebaseProvider } from '@/firebase/provider';
import { initializeFirebase, useAuth } from '@/firebase';
import { onAuthStateChanged, signInAnonymously } from 'firebase/auth';

interface FirebaseClientProviderProps {
  children: ReactNode;
}

// Um novo componente para lidar com a lógica de login anônimo
function AuthHandler({ children }: { children: ReactNode }) {
  const auth = useAuth();
  const [isSigningIn, setIsSigningIn] = useState(true);

  useEffect(() => {
    if (!auth) return;

    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (user) {
        // O usuário está logado, podemos parar o estado de carregamento.
        setIsSigningIn(false);
      } else {
        // O usuário não está logado, vamos logá-lo anonimamente.
        signInAnonymously(auth).catch((error) => {
          console.error("Falha no login anônimo:", error);
          // Ainda é necessário parar o carregamento, mesmo se o login falhar
          setIsSigningIn(false);
        });
      }
    });

    // Limpa a inscrição ao desmontar o componente
    return () => unsubscribe();
  }, [auth]);

  // Enquanto verifica o estado de autenticação e faz login, podemos mostrar um loader
  // ou simplesmente não renderizar nada. Para este app, os filhos estão ok.
  return <>{children}</>;
}


export function FirebaseClientProvider({ children }: FirebaseClientProviderProps) {
  const firebaseServices = useMemo(() => {
    // Inicializa o Firebase no lado do cliente, uma vez por montagem do componente.
    return initializeFirebase();
  }, []); // O array de dependências vazio garante que isso rode apenas uma vez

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
