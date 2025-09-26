'use client';

import { useState, useEffect } from 'react';
import {
  Query,
  onValue,
  off,
  DataSnapshot,
  DatabaseError,
} from 'firebase/database';
import { errorEmitter } from '@/firebase/error-emitter';

export type WithId<T> = T & { id: string };

export interface UseRtdbListOptions {
  orderBy?: string;
  order?: 'asc' | 'desc';
  limit?: number;
}

export interface UseRtdbListResult<T> {
  data: WithId<T>[] | null;
  isLoading: boolean;
  error: DatabaseError | Error | null;
}

export function useRtdbList<T = any>(
  memoizedQuery: Query | null | undefined,
  options?: UseRtdbListOptions
): UseRtdbListResult<T> {
  type ResultItemType = WithId<T>;
  type StateDataType = ResultItemType[] | null;

  const [data, setData] = useState<StateDataType>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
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
        let results: ResultItemType[] = Object.keys(val).map(key => ({
          ...(val[key] as T),
          id: key,
        }));
        
        // Client-side sorting and limiting
        if (options?.orderBy) {
          results.sort((a, b) => {
            const aVal = (a as any)[options.orderBy!];
            const bVal = (b as any)[options.orderBy!];
            if (aVal < bVal) return options.order === 'desc' ? 1 : -1;
            if (aVal > bVal) return options.order === 'desc' ? -1 : 1;
            return 0;
          });
        }
        if(options?.limit) {
          results = results.slice(0, options.limit);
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
      // You might want to emit a global error here if you have a system for it
    };

    onValue(memoizedQuery, handleValue, handleError);

    return () => {
      if(memoizedQuery) {
        off(memoizedQuery, 'value', handleValue);
      }
    };
  }, [memoizedQuery, options?.orderBy, options?.order, options?.limit]);

  return { data, isLoading, error };
}
