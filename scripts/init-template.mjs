#!/usr/bin/env node
import { lstatSync, readdirSync, readFileSync, unlinkSync, writeFileSync } from 'node:fs';
import { extname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(fileURLToPath(new URL('..', import.meta.url)));
const SELF_RELATIVE = 'scripts/init-template.mjs';

const SKIP_DIRS = new Set([
  '.agents',
  '.claude',
  '.git',
  '.turbo',
  '.astro',
  '.expo',
  '.generated',
  '.storage',
  'node_modules',
  'dist',
  'coverage',
  'cache',
  'target',
]);

const SKIP_FILES = new Set(['pnpm-lock.yaml', SELF_RELATIVE]);

const TEXT_EXTENSIONS = new Set([
  '',
  '.cjs',
  '.conf',
  '.css',
  '.dockerignore',
  '.example',
  '.html',
  '.js',
  '.json',
  '.lock',
  '.md',
  '.mjs',
  '.mts',
  '.sql',
  '.toml',
  '.ts',
  '.tsx',
  '.txt',
  '.yaml',
  '.yml',
  '.astro',
]);

function parseArgs(argv) {
  let name;
  let dryRun = false;
  let removeSelf = false;

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--dry-run') {
      dryRun = true;
    } else if (arg === '--remove-self') {
      removeSelf = true;
    } else if (arg === '--name') {
      name = argv[i + 1];
      i += 1;
    } else if (arg.startsWith('--name=')) {
      name = arg.slice('--name='.length);
    }
  }

  return { name, dryRun, removeSelf };
}

function walk(dir, results = []) {
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    const rel = relative(ROOT, full);
    const stats = lstatSync(full);

    if (stats.isSymbolicLink()) {
      continue;
    }

    if (stats.isDirectory()) {
      if (!SKIP_DIRS.has(entry)) {
        walk(full, results);
      }
      continue;
    }

    if (SKIP_FILES.has(rel) || SKIP_FILES.has(entry)) {
      continue;
    }

    const ext = extname(entry);
    if (TEXT_EXTENSIONS.has(ext) || entry.startsWith('.')) {
      results.push({ full, rel });
    }
  }

  return results;
}

const { name, dryRun, removeSelf } = parseArgs(process.argv.slice(2));

if (!name || !/^[a-z][a-z0-9-]*$/.test(name)) {
  console.error(
    'Usage: pnpm template:init -- --name <kebab-case-project-name> [--dry-run] [--remove-self]',
  );
  console.error('Example: pnpm template:init -- --name acme-app');
  process.exit(1);
}

const snakeName = name.replaceAll('-', '_');
const replacements = [
  ['@monostack-kit', `@${name}`],
  ['monostack-kit', name],
  ['monostack_kit', snakeName],
  ['monostack', name],
];

const files = walk(ROOT);
const touched = [];

for (const { full, rel } of files) {
  const original = readFileSync(full, 'utf8');
  let updated = original;

  for (const [from, to] of replacements) {
    updated = updated.replaceAll(from, to);
  }

  if (updated !== original) {
    touched.push(rel);
    if (!dryRun) {
      writeFileSync(full, updated, 'utf8');
    }
  }
}

if (removeSelf && !dryRun) {
  unlinkSync(join(ROOT, SELF_RELATIVE));
  const pkgPath = join(ROOT, 'package.json');
  const pkg = JSON.parse(readFileSync(pkgPath, 'utf8'));
  if (pkg.scripts && 'template:init' in pkg.scripts) {
    delete pkg.scripts['template:init'];
    writeFileSync(pkgPath, `${JSON.stringify(pkg, null, 2)}\n`, 'utf8');
  }
}

const verb = dryRun ? 'Would update' : 'Updated';
console.log(`${verb} ${touched.length} files for "${name}" (db: "${snakeName}"):`);
for (const file of touched) {
  console.log(`  - ${file}`);
}

if (!dryRun) {
  console.log('\nNext steps:');
  console.log('  1. pnpm install');
  console.log('  2. cp apps/api/.env.example apps/api/.env   # set BETTER_AUTH_SECRET');
  console.log('  3. cp apps/web/.env.example apps/web/.env');
  console.log('  4. cp apps/mobile/.env.example apps/mobile/.env');
  console.log('  5. pnpm services:up && pnpm --filter @' + name + '/api db:migrate');
  console.log('  6. pnpm exec prettier --write .   # renamed tables change column padding');
  console.log('  7. pnpm check');
}
