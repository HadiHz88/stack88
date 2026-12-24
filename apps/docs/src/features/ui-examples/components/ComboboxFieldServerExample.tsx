import { useRef, useState } from 'react';

import { ComboboxField, type ComboboxOption } from '@stack88/ui';

import { MEMBERS } from '~/features/ui-examples/ui-examples.constants';

const RESPONSE_TIME_MS = 500;
const RESULTS = 5;

function findMembers(search: string): ComboboxOption[] {
  return MEMBERS.filter(({ name }) => name.toLowerCase().includes(search.toLowerCase()))
    .slice(0, RESULTS)
    .map(({ name }) => ({ value: name, label: name }));
}

export function ComboboxFieldServerExample() {
  const [members, setMembers] = useState<ComboboxOption[]>([]);
  const [options, setOptions] = useState(() => findMembers(''));
  const [loading, setLoading] = useState(false);
  const request = useRef<number>(undefined);

  // Stands in for a request. In the web app, this is a query whose key holds the search.
  function search(text: string) {
    window.clearTimeout(request.current);
    setLoading(true);
    request.current = window.setTimeout(() => {
      setOptions(findMembers(text));
      setLoading(false);
    }, RESPONSE_TIME_MS);
  }

  return (
    <div className="max-w-sm">
      <ComboboxField
        emptyMessage="Nobody has that name."
        label="Reviewers"
        loading={loading}
        onSearchChange={search}
        onValueChange={setMembers}
        options={options}
        placeholder="Search people…"
        removeLabel={(label) => `Remove ${label}`}
        value={members}
      />
    </div>
  );
}
