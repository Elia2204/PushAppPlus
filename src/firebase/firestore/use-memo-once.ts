'use client';
import { useRef } from 'react';
import { isEqual } from 'lodash';

/**
 * A hook that memoizes a value, but only if it's deeply equal to the previous value.
 * This is useful for preventing re-renders when passing complex objects as props.
 * Unlike useMemo, this hook guarantees that the value will only be updated when it
 * actually changes, not just when the dependency array changes.
 * @param value The value to memoize.
 * @returns The memoized value.
 */
export const useMemoOnce = <T>(value: T): T => {
  const ref = useRef<T>(value);
  if (!isEqual(value, ref.current)) {
    ref.current = value;
  }
  return ref.current;
};
