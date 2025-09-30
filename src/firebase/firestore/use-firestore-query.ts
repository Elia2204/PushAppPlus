'use client';

import { useState, useEffect, useMemo } from 'react';
import {
  Query,
  onSnapshot,
  query,
  QuerySnapshot,
  DocumentData,
} from 'firebase/firestore';
import type { FirestoreError } from 'firebase/firestore';
import { useMemoOnce } from './use-memo-once';


export interface UseFirestoreQueryResult<T> {
  data: T[] | null;
  isLoading: boolean;
  error: FirestoreError | null;
}

export function useFirestoreQuery<T = any>(
  memoizedQuery: Query | null | undefined,
): UseFirestoreQueryResult<T> {
  
  const [data, setData] = useState<T[] | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<FirestoreError | null>(null);
  
  const stableQuery = useMemoOnce(memoizedQuery);

  useEffect(() => {
    if (!stableQuery) {
      setData(null);
      setIsLoading(false);
      setError(null);
      return;
    }
    
    setIsLoading(true);
    setError(null);

    const unsubscribe = onSnapshot(
      stableQuery,
      (snapshot: QuerySnapshot<DocumentData>) => {
        const results = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as T));
        setData(results);
        setError(null);
        setIsLoading(false);
      },
      (err: FirestoreError) => {
        console.error("Firestore Query Error:", err);
        setError(err);
        setData(null);
        setIsLoading(false);
      }
    );

    return () => unsubscribe();
  }, [stableQuery]);

  return { data, isLoading, error };
}
