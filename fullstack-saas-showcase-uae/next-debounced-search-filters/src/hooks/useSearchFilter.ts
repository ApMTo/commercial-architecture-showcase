import { useMemo, useState } from 'react';

import { useDebouncedValue } from './useDebouncedValue';

export interface SearchFilterState {
  /** Immediate value bound to input — updates on every keystroke. */
  inputValue: string;
  /** Debounced value used in API query keys. */
  queryValue: string;
  setInputValue: (value: string) => void;
  /** Stable filter object for React Query keys. */
  filter: { search: string };
  isDebouncing: boolean;
}

export function useSearchFilter(debounceMs = 300): SearchFilterState {
  const [inputValue, setInputValue] = useState('');
  const queryValue = useDebouncedValue(inputValue, debounceMs);

  const filter = useMemo(() => ({ search: queryValue }), [queryValue]);

  return {
    inputValue,
    queryValue,
    setInputValue,
    filter,
    isDebouncing: inputValue !== queryValue,
  };
}
