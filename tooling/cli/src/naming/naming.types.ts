export type CaseNames = {
  readonly kebab: string;
  readonly camel: string;
  readonly pascal: string;
  readonly constant: string;
  readonly snake: string;
  readonly words: string;
};

export type DomainNames = {
  readonly scope: string;
  readonly domain: CaseNames;
  readonly entity: CaseNames;
};
