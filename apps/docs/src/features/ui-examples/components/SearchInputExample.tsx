import { useState } from 'react';

import { SearchInput, Text } from '@stack88/ui';

import { MEMBERS } from '~/features/ui-examples/ui-examples.constants';

export function SearchInputExample() {
  const [query, setQuery] = useState('');
  const matches = MEMBERS.filter(({ name }) => name.toLowerCase().includes(query.toLowerCase()));

  return (
    <div className="flex max-w-xs flex-col gap-3">
      <SearchInput
        aria-label="Search members"
        onChange={(event) => setQuery(event.target.value)}
        placeholder="Search members…"
        value={query}
      />
      <Text aria-live="polite" tone="muted" variant="small">
        {matches.length} of {MEMBERS.length} members
      </Text>
    </div>
  );
}
