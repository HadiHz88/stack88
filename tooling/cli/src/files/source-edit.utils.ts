import {
  isArrayLiteralExpression,
  isCallExpression,
  isClassDeclaration,
  isDecorator,
  isExportDeclaration,
  isIdentifier,
  isImportDeclaration,
  isObjectLiteralExpression,
  isPropertyAssignment,
  isStringLiteral,
  type ArrayLiteralExpression,
  type Decorator,
  type ExportDeclaration,
  type SourceFile,
} from 'typescript/ast';
import { API, ScriptKind } from 'typescript/sync';

import { CliError } from '../cli/cli.error.js';
import type { ExportEdit, ModuleRegistration } from './source-edit.types.js';

// TypeScript 7 parses in its native compiler process, so every read of the tree happens inside
// `read`, before the process is closed.
function parse<T>(path: string, source: string, read: (file: SourceFile) => T): T {
  const api = new API();
  try {
    return read(api.createSourceFile(path, source, { scriptKind: ScriptKind.TS }).sourceFile);
  } finally {
    api.close();
  }
}

function splice(source: string, at: number, text: string): string {
  return `${source.slice(0, at)}${text}${source.slice(at)}`;
}

function specifierOf(node: ExportDeclaration): string | undefined {
  const { moduleSpecifier } = node;

  return moduleSpecifier && isStringLiteral(moduleSpecifier) ? moduleSpecifier.text : undefined;
}

export function addSortedExport({ path, source, statement, specifier }: ExportEdit): string {
  return parse(path, source, (file) => {
    const exports = file.statements.filter(isExportDeclaration);

    if (exports.some((node) => specifierOf(node) === specifier)) {
      throw new CliError(`${path} already re-exports ${specifier}.`);
    }

    const next = exports.find((node) => (specifierOf(node) ?? '') > specifier);
    if (next) {
      return splice(source, next.getStart(file), `${statement}\n`);
    }

    return `${source.trimEnd()}\n${statement}\n`;
  });
}

function importsArrayOf(decorator: Decorator): ArrayLiteralExpression | undefined {
  const call = decorator.expression;
  if (!isCallExpression(call) || !isIdentifier(call.expression)) {
    return undefined;
  }
  const [options] = call.arguments;
  if (call.expression.text !== 'Module' || !options || !isObjectLiteralExpression(options)) {
    return undefined;
  }

  const imports = options.properties
    .filter(isPropertyAssignment)
    .find((property) => isIdentifier(property.name) && property.name.text === 'imports');

  return imports && isArrayLiteralExpression(imports.initializer) ? imports.initializer : undefined;
}

function findModuleImports(file: SourceFile): ArrayLiteralExpression | undefined {
  for (const statement of file.statements.filter(isClassDeclaration)) {
    for (const decorator of statement.modifiers?.filter(isDecorator) ?? []) {
      const imports = importsArrayOf(decorator);
      if (imports) {
        return imports;
      }
    }
  }

  return undefined;
}

export function registerNestModule(registration: ModuleRegistration): string {
  const { path, source, moduleName, importPath } = registration;

  return parse(path, source, (file) => {
    const imports = findModuleImports(file);

    if (!imports) {
      throw new CliError(
        `${path} has no @Module({ imports: [...] }) to register ${moduleName} in.`,
      );
    }
    if (imports.elements.some((element) => element.getText(file) === moduleName)) {
      throw new CliError(`${path} already registers ${moduleName}.`);
    }

    const last = imports.elements.at(-1);
    const withModule = last
      ? splice(source, last.end, `, ${moduleName}`)
      : splice(source, imports.elements.pos, moduleName);
    const lastImport = file.statements.findLast(isImportDeclaration);

    return splice(
      withModule,
      lastImport?.end ?? 0,
      `\nimport { ${moduleName} } from '${importPath}';`,
    );
  });
}
