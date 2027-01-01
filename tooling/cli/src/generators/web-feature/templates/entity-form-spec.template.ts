import type { DomainNames } from '../../../naming/naming.types.js';
import { sampleTemplate } from './sample.template.js';

function entityFormSpecSetup(names: DomainNames): string {
  const { scope, entity } = names;

  return `import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { I18nextProvider } from 'react-i18next';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import type { ${entity.pascal} } from '${scope}/schemas';

import { i18n } from '$/lib/i18n/i18n';

import { ${entity.pascal}Form } from './${entity.pascal}Form';

type Endpoint = { method: string; path: string };
type CallOptions = { params?: unknown; body?: unknown };

const callEndpointMock = vi.fn<(endpoint: Endpoint, options?: CallOptions) => Promise<unknown>>();
const navigateMock = vi.fn<(options: unknown) => Promise<void>>();

vi.mock('$/lib/api-client', () => ({
  callEndpoint: (endpoint: Endpoint, options?: CallOptions) => callEndpointMock(endpoint, options),
}));

vi.mock('@tanstack/react-router', () => ({ useNavigate: () => navigateMock }));

${sampleTemplate(names)}

function renderForm(${entity.camel}: ${entity.pascal} | null) {
  render(
    <QueryClientProvider client={new QueryClient()}>
      <I18nextProvider i18n={i18n}>
        <${entity.pascal}Form ${entity.camel}={${entity.camel}} />
      </I18nextProvider>
    </QueryClientProvider>,
  );
}

function requests() {
  return callEndpointMock.mock.calls.map(([endpoint, options]) => [endpoint.method, options]);
}
`;
}

export function entityFormSpecTemplate(names: DomainNames): string {
  const { domain, entity } = names;

  return `${entityFormSpecSetup(names)}
describe('${entity.pascal}Form', () => {
  beforeEach(() => {
    callEndpointMock.mockReset();
    callEndpointMock.mockResolvedValue(SAMPLE);
    navigateMock.mockReset();
  });

  it('asks for a name before it calls the API', async () => {
    const user = userEvent.setup();
    renderForm(null);

    await user.click(screen.getByRole('button', { name: 'Save' }));

    expect(await screen.findByText('Enter a name.')).toBeInTheDocument();
    expect(requests()).toEqual([]);
  });

  it('creates a ${entity.words} and opens its page', async () => {
    const user = userEvent.setup();
    renderForm(null);

    await user.type(screen.getByLabelText('Name'), '  Example {Enter}');

    await vi.waitFor(() =>
      expect(navigateMock).toHaveBeenCalledWith({
        to: '/${domain.kebab}/$${entity.camel}Id',
        params: { ${entity.camel}Id: SAMPLE.id },
      }),
    );
    expect(requests()).toEqual([['POST', { body: { name: 'Example' } }]]);
  });

  it('changes the ${entity.words} it was given', async () => {
    const user = userEvent.setup();
    renderForm(SAMPLE);

    await user.type(screen.getByLabelText('Name'), ' two{Enter}');

    await vi.waitFor(() =>
      expect(requests()).toEqual([
        ['PATCH', { params: { id: SAMPLE.id }, body: { name: 'Example two' } }],
      ]),
    );
  });

  it('keeps what was typed when saving fails', async () => {
    const user = userEvent.setup();
    callEndpointMock.mockRejectedValue(new Error('offline'));
    renderForm(null);

    await user.type(screen.getByLabelText('Name'), 'Example{Enter}');

    expect(await screen.findByText(i18n.t('errors.unexpected'))).toBeInTheDocument();
    expect(screen.getByLabelText('Name')).toHaveValue('Example');
    expect(navigateMock).not.toHaveBeenCalled();
  });
});
`;
}
