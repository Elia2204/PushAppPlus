'use client';

import { useState, useEffect } from 'react';
import {
  Query,
  onValue,
  off,
  DataSnapshot,
  DatabaseError,
} from 'firebase/database';

export type WithId<T> = T & { id: string };

export interface UseRtdbListResult<T> {
  data: WithId<T>[] | null;
  isLoading: boolean;
  error: DatabaseError | Error | null;
}

export function useRtdbList<T = any>(
  memoizedQuery: Query | null | undefined,
): UseRtdbListResult<T> {
  type ResultItemType = WithId<T>;
  type StateDataType = ResultItemType[] | null;

  const [data, setData] = useState<StateDataType>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<DatabaseError | Error | null>(null);

  useEffect(() => {
    if (!memoizedQuery) {
      setData(null);
      setIsLoading(false);
      setError(null);
      return;
    }

    setIsLoading(true);
    setError(null);

    const handleValue = (snapshot: DataSnapshot) => {
      if (snapshot.exists()) {
        const val = snapshot.val();
        let results: ResultItemType[] = [];
        if (Array.isArray(val)) {
            // If Firebase returns an array (which can happen with certain queries), filter out nulls.
            results = val.filter(item => item).map((item, index) => ({
                ...item,
                id: item.id || String(index), // Use existing id or fallback to index
            }));
        } else if (typeof val === 'object' && val !== null) {
            // Handle data as an object.
            results = Object.keys(val).map(key => ({
                ...(val[key] as T),
                id: key,
            }));
        }
        setData(results);
      } else {
        setData([]);
      }
      setError(null);
      setIsLoading(false);
    };

    const handleError = (error: DatabaseError) => {
      console.error("RTDB Error:", error);
      setError(error);
      setData(null);
      setIsLoading(false);
    };

    onValue(memoizedQuery, handleValue, handleError);

    return () => {
      if(memoizedQuery) {
        off(memoizedQuery, 'value', handleValue);
      }
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [memoizedQuery]);

  return { data, isLoading, error };
}
