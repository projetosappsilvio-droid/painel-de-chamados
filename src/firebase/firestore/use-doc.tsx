// src/firebase/firestore/use-doc.tsx
'use client';
import { useState, useEffect } from 'react';
import {
  doc,
  onSnapshot,
  DocumentReference,
  DocumentData,
  FirestoreError,
} from 'firebase/firestore';
import { useFirestore } from '../provider';

// This hook provides a real-time stream of a single document from a Firestore collection.
// It returns the data, loading state, and error state.
// The data is updated in real-time as the document changes.
export const useDoc = <T extends DocumentData>(
  docRefOrPath: DocumentReference | string | null
): {
  data: (T & { id: string }) | null;
  loading: boolean;
  error: FirestoreError | null;
} => {
  const firestore = useFirestore();
  const [data, setData] = useState<(T & { id: string }) | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<FirestoreError | null>(null);

  useEffect(() => {
    if (!firestore || !docRefOrPath) {
      setData(null);
      setLoading(false);
      return;
    }

    setLoading(true);
    const docRef =
      typeof docRefOrPath === 'string'
        ? doc(firestore, docRefOrPath)
        : docRefOrPath;

    const unsubscribe = onSnapshot(
      docRef,
      (snapshot) => {
        if (snapshot.exists()) {
          setData({
            id: snapshot.id,
            ...snapshot.data(),
          } as T & { id: string });
        } else {
          setData(null);
        }
        setLoading(false);
        setError(null);
      },
      (err) => {
        console.error(err);
        setError(err);
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, [firestore, docRefOrPath]);

  return { data, loading, error };
};
