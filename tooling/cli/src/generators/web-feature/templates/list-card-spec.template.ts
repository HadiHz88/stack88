import type { DomainNames } from '../../../naming/naming.types.js';
import { sampleTemplate } from './sample.template.js';

function listCardSpecSetup(names: DomainNames): string {
  const { scope, domain, entity } = names;
  const param = `${entity.camel}Id`;

  return `import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';
import type { ReactNode } from 'react';
import { I18nextProvider } from 'react-i18next';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import type { ${entity.pascal} } from '${scope}/schemas';
import type { TableSearch } from '${scope}/table';

import { i18n } from '$/lib/i18n/i18n';
import { AppTableLabels } from '$/shared/components/AppTableLabels';

import { ${domain.pascal}Card } from './${domain.pascal}Card';

type Endpoint = { method: string; path: string };
type CallOptions = { query?: unknown };

const callEndpointMock = vi.fn<(endpoint: Endpoint, options?: CallOptions) => Promise<unknown>>();

vi.mock('$/lib/api-client', () => ({
  callEndpoint: (endpoint: Endpoint, options?: CallOptions) => callEndpointMock(endpoint, options),
}));

vi.mock('@tanstack/react-router', () => ({
  Link: ({ children, params }: { children: ReactNode; params: { ${param}: string } }) => (
    <a href={params.${param}}>{children}</a>
  ),
}));

${sampleTemplate(names)}

function renderCard(search: TableSearch = {}) {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });

  render(
    <QueryClientProvider client={queryClient}>
      <I18nextProvider i18n={i18n}>
        <AppTableLabels>
          <${domain.pascal}Card onSearchChange={vi.fn<() => void>()} search={search} />
        </AppTableLabels>
      </I18nextProvider>
    </QueryClientProvider>,
  );
}

function answerWith(items: ${entity.pascal}[]) {
  callEndpointMock.mockResolvedValue({ items, total: items.length, page: 1, pageSize: 20 });
}
`;
}

export function listCardSpecTemplate(names: DomainNames): string {
  const { domain } = names;

  return `${listCardSpecSetup(names)}
describe('${domain.pascal}Card', () => {
  beforeEach(() => {
    callEndpointMock.mockReset();
  });

  it('links each row to its page', async () => {
    answerWith([SAMPLE]);
    renderCard();

    expect(await screen.findByRole('link', { name: SAMPLE.name })).toHaveAttribute('href', SAMPLE.id);
  });

  it('asks the API for the page in the URL, and forgives an unknown sort', async () => {
    answerWith([SAMPLE]);
    renderCard({ page: 2, q: 'exa', sort: 'unknown' });

    await screen.findByRole('link', { name: SAMPLE.name });
    expect(callEndpointMock.mock.calls[0]?.[1]?.query).toEqual({
      page: 2,
      q: 'exa',
      sort: '-createdAt',
    });
  });

  it('tells an empty list from a search that matches nothing', async () => {
    answerWith([]);
    renderCard();
    expect(await screen.findByText(i18n.t('none', { ns: '${domain.kebab}' }))).toBeInTheDocument();

    renderCard({ q: 'nothing' });
    expect(await screen.findByText(i18n.t('empty', { ns: '${domain.kebab}' }))).toBeInTheDocument();
  });

  it('says when the list could not be loaded', async () => {
    callEndpointMock.mockRejectedValue(new Error('offline'));
    renderCard();

    expect(await screen.findByText(i18n.t('loadError', { ns: '${domain.kebab}' }))).toBeInTheDocument();
  });
});
`;
}
