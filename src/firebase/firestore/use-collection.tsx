// src/firebase/firestore/use-collection.tsx
'use client';
import { useState, useEffect } from 'react';
import {
  collection,
  query,
  onSnapshot,
  Query,
  DocumentData,
  FirestoreError,
} from 'firebase/firestore';
import { useFirestore } from '../provider';

// This hook provides a real-time stream of documents from a Firestore collection.
// It returns the data, loading state, and error state.
// The data is updated in real-time as the collection changes.
export const useCollection = <T extends DocumentData>(
  collectionNameOrQuery: string | Query | null
): {
  data: (T & { id: string })[] | null;
  loading: boolean;
  error: FirestoreError | null;
} => {
  const firestore = useFirestore();
  const [data, setData] = useState<(T & { id: string })[] | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<FirestoreError | null>(null);

  useEffect(() => {
    if (!firestore || !collectionNameOrQuery) {
      setData(null);
      setLoading(false);
      return;
    }

    setLoading(true);
    let q: Query;
    if (typeof collectionNameOrQuery === 'string') {
      q = query(collection(firestore, collectionNameOrQuery));
    } else {
      q = collectionNameOrQuery;
    }

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const docs = snapshot.docs.map(
          (doc) => ({ id: doc.id, ...doc.data() } as T & { id: string })
        );
        setData(docs);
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
  }, [firestore, collectionNameOrQuery]);

  return { data, loading, error };
};
