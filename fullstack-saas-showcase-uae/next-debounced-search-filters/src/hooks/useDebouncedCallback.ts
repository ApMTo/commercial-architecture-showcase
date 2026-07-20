import { useCallback, useEffect, useRef } from 'react';

/** Returns a stable callback that debounces invocations. */
export function useDebouncedCallback<T extends (...args: never[]) => void>(
  callback: T,
  delayMs = 300,
): T {
  const callbackRef = useRef(callback);
  const timerRef = useRef<ReturnType<typeof setTimeout>>();

  useEffect(() => {
    callbackRef.current = callback;
  }, [callback]);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  return useCallback(
    ((...args: Parameters<T>) => {
      if (timerRef.current) clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => callbackRef.current(...args), delayMs);
    }) as T,
    [delayMs],
  );
}
