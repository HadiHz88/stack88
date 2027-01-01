export const USAGE = `Usage: pnpm create @stack88 [directory] [options]

Starts a project from the stack88 template. Anything not passed as a flag is asked for;
with -y (or without a terminal) the defaults below are used instead. Without a directory it
asks for the project name and creates ./<name>.

Options:
  --name <name>          Project name, kebab-case (default: the directory name)
  --title <title>        Name people see in the apps and emails (default: my-app gives My App)
  --scope <@scope>       npm scope for the workspaces (default: @<name>)
  --small                A smaller start: the API and the web app in English, with email and password
                         sign-in only; --apps, --languages and --desktop still add to it
  --apps <list>          Apps to keep, comma-separated: api,web,mobile,showcase,infra (default: all;
                         mobile is experimental)
  --languages <list>     Languages to keep, comma-separated: en,fr,ar (default: all; en always stays)
  --no-desktop           Drop the Tauri desktop shell from apps/web
  --example              Keep the posts example, a finished feature to read (needs the API)
  --env                  Write .env files from each app's .env.example, with a fresh auth secret
  --install              Run pnpm install
  --git                  Run git init and commit the starting point
  --template <source>    Template to start from: a giget source or a local checkout
                         (default: github:HadiHz88/stack88 at this version's tag)
  --here                 Turn the current directory (a copy of the template) into the project
  --dry-run              Show what would happen and leave the disk untouched
  -y, --yes              Take every default and never prompt
  -h, --help             Show this help
`;
