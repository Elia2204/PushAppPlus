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
        
        // Firebase can return an array for queries with orderBy.
        if (Array.isArray(val)) {
            // If Firebase returns an array (which can happen with certain queries), filter out nulls.
            // When using limitToLast, Firebase might include nulls for sparse arrays.
            results = val.filter(item => item).map((item, index) => ({
                ...item,
                // If the item doesn't have its own ID, we can't rely on the array index.
                // It's crucial that data pushed to lists has a unique ID stored in it.
                id: item.id || `generated-id-${index}`,
            }));
        } else if (typeof val === 'object' && val !== null) {
            // Handle data as an object (the most common case).
            results = Object.keys(val).map(key => ({
                ...(val[key] as T),
                id: key,
            }));
        }
        setData(results);
      } else {
        setData([]); // No data exists at the query location.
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
