import type { translateStandardSchemaIssues } from '@nestjs/i18n';

export type ValidationIssue = Parameters<typeof translateStandardSchemaIssues>[0][number];
