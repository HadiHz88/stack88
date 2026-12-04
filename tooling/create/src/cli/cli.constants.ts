export const USAGE = `Usage: create-monostack-kit [directory] [options]

Starts a project from the monostack-kit template. Anything not passed as a flag is asked for;
with -y (or without a terminal) the defaults below are used instead.

Options:
  --name <name>          Project name, kebab-case (default: the directory name)
  --scope <@scope>       npm scope for the workspaces (default: @<name>)
  --apps <list>          Apps to keep, comma-separated: api,web,mobile,showcase,infra (default: all)
  --no-desktop           Drop the Tauri desktop shell from apps/web
  --env                  Write .env files from each app's .env.example, with a fresh auth secret
  --install              Run pnpm install
  --git                  Run git init and commit the starting point
  --template <source>    Template to start from: a giget source or a local checkout
                         (default: github:HadiHz88/monostack-kit at this version's tag)
  --here                 Turn the current directory (a copy of the template) into the project
  --dry-run              Show what would happen and leave the disk untouched
  -y, --yes              Take every default and never prompt
  -h, --help             Show this help
`;
