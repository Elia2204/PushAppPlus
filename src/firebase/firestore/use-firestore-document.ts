'use client';

import { useState, useEffect } from 'react';
import {
  DocumentReference,
  onSnapshot,
  doc,
  DocumentSnapshot,
} from 'firebase/firestore';
import type { FirestoreError } from 'firebase/firestore';
import { useMemoOnce } from './use-memo-once';

export interface UseFirestoreDocumentResult<T> {
  data: T | null;
  isLoading: boolean;
  error: FirestoreError | null;
}

export function useFirestoreDocument<T = any>(
  memoizedDocRef: DocumentReference | null | undefined,
): UseFirestoreDocumentResult<T> {
  
  const [data, setData] = useState<T | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<FirestoreError | null>(null);

  const stableRef = useMemoOnce(memoizedDocRef);

  useEffect(() => {
    if (!stableRef) {
      setData(null);
      setIsLoading(false);
      setError(null);
      return;
    }

    setIsLoading(true);
    setError(null);

    const unsubscribe = onSnapshot(
      stableRef,
      (snapshot: DocumentSnapshot) => {
        if (snapshot.exists()) {
          setData({ id: snapshot.id, ...snapshot.data() } as T);
        } else {
          setData(null);
        }
        setError(null);
        setIsLoading(false);
      },
      (err: FirestoreError) => {
        console.error("Firestore Document Error:", err);
        setError(err);
        setData(null);
        setIsLoading(false);
      }
    );

    return () => unsubscribe();
  }, [stableRef]);

  return { data, isLoading, error };
}
