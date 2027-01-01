export type ApiDomainInput = {
  readonly name: string;
  readonly entity: string | undefined;
  readonly table: boolean;
  readonly owned: boolean;
};

export type ApiDomainOptions = Pick<ApiDomainInput, 'table' | 'owned'>;
