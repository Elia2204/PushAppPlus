'use client';
    
import { useState, useEffect } from 'react';
import {
  DatabaseReference,
  onValue,
  off,
  DataSnapshot,
} from 'firebase/database';
import { errorEmitter } from '@/firebase/error-emitter';

type WithId<T> = T & { id: string };

export interface UseRtdbValueResult<T> {
  data: WithId<T> | null;
  isLoading: boolean;
  error: Error | null;
}

export function useRtdbValue<T = any>(
  memoizedDbRef: DatabaseReference | null | undefined,
): UseRtdbValueResult<T> {
  type StateDataType = WithId<T> | null;

  const [data, setData] = useState<StateDataType>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    if (!memoizedDbRef) {
      setData(null);
      setIsLoading(false);
      setError(null);
      return;
    }

    setIsLoading(true);
    setError(null);

    const handleValue = (snapshot: DataSnapshot) => {
      if (snapshot.exists()) {
        setData({ ...(snapshot.val() as T), id: snapshot.key! });
      } else {
        setData(null);
      }
      setError(null);
      setIsLoading(false);
    };

    const handleError = (error: unknown) => {
      const normalizedError = error instanceof Error ? error : new Error('RTDB Error');
      console.error("RTDB Error:", normalizedError);
      setError(normalizedError);
      setData(null);
      setIsLoading(false);
      // Global error emission if needed
    };

    onValue(memoizedDbRef, handleValue, handleError);

    return () => {
      if (memoizedDbRef) {
        off(memoizedDbRef, 'value', handleValue);
      }
    };
  }, [memoizedDbRef]);

  return { data, isLoading, error };
}
