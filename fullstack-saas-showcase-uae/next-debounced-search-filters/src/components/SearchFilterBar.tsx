import React, { useEffect, useState } from 'react';

import { useSearchFilter } from '../hooks/useSearchFilter';

/** Demo: debounced search triggers mock API calls. */
export function SearchFilterBar() {
  const { inputValue, setInputValue, filter, isDebouncing } = useSearchFilter(400);
  const [results, setResults] = useState<string[]>([]);
  const [callCount, setCallCount] = useState(0);

  useEffect(() => {
    let cancelled = false;

    async function search() {
      setCallCount((c) => c + 1);
      await new Promise((r) => setTimeout(r, 200));
      if (cancelled) return;

      const mockData = ['Alpha Project', 'Beta Workspace', 'Gamma Initiative', 'Delta Hub'];
      const q = filter.search.toLowerCase();
      setResults(
        q ? mockData.filter((item) => item.toLowerCase().includes(q)) : mockData,
      );
    }

    void search();
    return () => {
      cancelled = true;
    };
  }, [filter]);

  return (
    <div className="search-filter">
      <input
        value={inputValue}
        onChange={(e) => setInputValue(e.target.value)}
        placeholder="Search…"
      />
      {isDebouncing && <span className="search-filter__pending">Searching…</span>}
      <p className="search-filter__meta">API calls: {callCount}</p>
      <ul>
        {results.map((r) => (
          <li key={r}>{r}</li>
        ))}
      </ul>
    </div>
  );
}
