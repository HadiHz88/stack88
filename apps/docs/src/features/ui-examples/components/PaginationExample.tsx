import { useState } from 'react';

import { Pagination } from '@stack88/ui';

import { MEMBERS } from '~/features/ui-examples/ui-examples.constants';

const PAGE_SIZE = 5;

export function PaginationExample() {
  const [page, setPage] = useState(0);
  const start = page * PAGE_SIZE;
  const end = Math.min(start + PAGE_SIZE, MEMBERS.length);

  return (
    <div className="flex flex-col gap-4">
      <ul className="flex min-h-40 flex-col gap-2">
        {MEMBERS.slice(start, end).map(({ name }) => (
          <li key={name}>{name}</li>
        ))}
      </ul>
      <Pagination
        canNext={end < MEMBERS.length}
        canPrevious={page > 0}
        label="Pages of members"
        nextLabel="Next page"
        onNext={() => setPage(page + 1)}
        onPrevious={() => setPage(page - 1)}
        previousLabel="Previous page"
        summary={`${start + 1}–${end} of ${MEMBERS.length}`}
      />
    </div>
  );
}
