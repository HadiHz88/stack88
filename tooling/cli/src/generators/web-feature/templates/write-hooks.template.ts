import type { DomainNames } from '../../../naming/naming.types.js';

function formImports({ scope, domain, entity }: DomainNames): string {
  const feature = `$/features/${domain.kebab}`;

  return `import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from '@tanstack/react-router';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

import {
  create${entity.pascal}Schema,
  type ${entity.pascal},
  type Create${entity.pascal}Input,
} from '${scope}/schemas';
import { toast } from '${scope}/ui';

import { create${entity.pascal}, update${entity.pascal} } from '${feature}/api/${domain.kebab}.api';
import { ${domain.constant}_QUERY_KEYS } from '${feature}/model/${domain.kebab}.constants';
import { ${entity.camel}QueryOptions } from '${feature}/queries/${domain.kebab}.queries';
import { useFieldErrors } from '$/shared/hooks/useFieldErrors';
import { apiErrorMessage } from '$/shared/utils/error.utils';
`;
}

export function formHookTemplate(names: DomainNames): string {
  const { domain, entity } = names;

  return `${formImports(names)}
export function use${entity.pascal}Form(${entity.camel}: ${entity.pascal} | null) {
  const { t } = useTranslation('${domain.kebab}');
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const form = useForm<Create${entity.pascal}Input>({
    resolver: zodResolver(create${entity.pascal}Schema),
    defaultValues: { name: ${entity.camel}?.name ?? '' },
  });
  // The input stops at the longest name, so a blank one is the only mistake left to explain.
  const fieldError = useFieldErrors(form, (message) =>
    message === undefined ? undefined : t('form.nameRequired'),
  );

  const { mutate, isPending, error } = useMutation({
    mutationFn: (input: Create${entity.pascal}Input) =>
      ${entity.camel} === null ? create${entity.pascal}(input) : update${entity.pascal}(${entity.camel}.id, input),
    onSuccess: async (saved) => {
      queryClient.setQueryData(${entity.camel}QueryOptions(saved.id).queryKey, saved);
      await queryClient.invalidateQueries({ queryKey: ${domain.constant}_QUERY_KEYS.LIST });
      toast.success(t(${entity.camel} === null ? 'form.created' : 'form.updated'));
      await navigate({ to: '/${domain.kebab}/$${entity.camel}Id', params: { ${entity.camel}Id: saved.id } });
    },
  });

  return {
    register: form.register,
    onSubmit: form.handleSubmit((input) => mutate(input)),
    fieldErrors: { name: fieldError('name') },
    isPending,
    errorMessage:
      error === null ? null : apiErrorMessage(error, t('errors.unexpected', { ns: 'common' })),
  };
}
`;
}

export function deleteHookTemplate({ scope, domain, entity }: DomainNames): string {
  const feature = `$/features/${domain.kebab}`;

  return `import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from '@tanstack/react-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { toast } from '${scope}/ui';

import { delete${entity.pascal} } from '${feature}/api/${domain.kebab}.api';
import { ${domain.constant}_QUERY_KEYS } from '${feature}/model/${domain.kebab}.constants';
import { ${entity.camel}QueryOptions } from '${feature}/queries/${domain.kebab}.queries';
import { apiErrorMessage } from '$/shared/utils/error.utils';

export function useDelete${entity.pascal}(id: string) {
  const { t } = useTranslation('${domain.kebab}');
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const [isConfirmOpen, setConfirmOpen] = useState(false);

  const { mutate, isPending } = useMutation({
    mutationFn: () => delete${entity.pascal}(id),
    onSuccess: async () => {
      // Marked stale, not refetched: this page still shows the ${entity.words} until the navigation lands.
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: ${entity.camel}QueryOptions(id).queryKey,
          refetchType: 'none',
        }),
        queryClient.invalidateQueries({ queryKey: ${domain.constant}_QUERY_KEYS.LIST }),
      ]);
      toast.success(t('remove.success'));
      await navigate({ to: '/${domain.kebab}', replace: true });
    },
    onError: (error) => {
      setConfirmOpen(false);
      toast.error(apiErrorMessage(error, t('errors.unexpected', { ns: 'common' })));
    },
  });

  return { isConfirmOpen, setConfirmOpen, isDeleting: isPending, confirmDelete: () => mutate() };
}
`;
}
