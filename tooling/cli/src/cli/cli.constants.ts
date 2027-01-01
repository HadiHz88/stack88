export const USAGE = `Usage: kit <command> [options]

Commands:
  generate api-domain [name]   Shared schemas, a REST contract and a NestJS domain in apps/api
  generate web-feature [name]  Pages in apps/web for a domain made with --owned: a list, a form to
                               create and edit, and a page for each record

Options for both:
  --entity <name>   Singular entity name; defaults to <name> without its plural ending
  --dry-run         List the files that would change and write nothing
  -y, --yes         Take every default and never prompt
  -h, --help        Show this help

Options for generate api-domain:
  --table           Also add a Drizzle table and query it from the service
  --no-table        Skip the table without asking
  --owned           Give each record an owner: a table with create, read, update and delete for
                    the signed-in user's own records, and a test that keeps others out
  --no-owned        Skip the owner without asking
`;

export const GENERATE_COMMAND = 'generate';

export const API_DOMAIN_GENERATOR = 'api-domain';

export const WEB_FEATURE_GENERATOR = 'web-feature';
