export const USAGE = `Usage: kit <command> [options]

Commands:
  generate api-domain [name]   Shared schemas, a REST contract and a NestJS domain in apps/api

Options for generate api-domain:
  --entity <name>   Singular entity name; defaults to <name> without its plural ending
  --table           Also add a Drizzle table and query it from the service
  --no-table        Skip the table without asking
  --dry-run         List the files that would change and write nothing
  -y, --yes         Take every default and never prompt
  -h, --help        Show this help
`;

export const GENERATE_COMMAND = 'generate';

export const API_DOMAIN_GENERATOR = 'api-domain';
