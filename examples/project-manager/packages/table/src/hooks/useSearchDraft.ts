import { useEffect, useState } from 'react';

import { TABLE_SEARCH_DEBOUNCE_MS } from '../model/table.constants.js';
import { normalizeSearch } from '../utils/table-search.utils.js';

// Typing updates a local draft; the committed value only follows once typing pauses, so the URL
// and the query do not change on every keystroke. A new committed value (back button, a link)
// replaces the draft, unless it is what the draft already stands for: the committed value comes
// back normalized, and overwriting the draft with it would eat a space the user just typed.
export function useSearchDraft(value: string, onCommit: (next: string) => void) {
  const [draft, setDraft] = useState(value);
  const [committed, setCommitted] = useState(value);

  if (value !== committed) {
    setCommitted(value);

    if (value !== normalizeSearch(draft)) {
      setDraft(value);
    }
  }

  useEffect(() => {
    if (normalizeSearch(draft) === committed) {
      return undefined;
    }

    const timer = setTimeout(() => onCommit(draft), TABLE_SEARCH_DEBOUNCE_MS);

    return () => clearTimeout(timer);
  }, [draft, committed, onCommit]);

  return [draft, setDraft] as const;
}
