import ts from 'typescript';

import { CliError } from '../cli/cli.error.js';
import type { ExportEdit, ModuleRegistration } from './source-edit.types.js';

function parse(path: string, source: string): ts.SourceFile {
  return ts.createSourceFile(path, source, ts.ScriptTarget.Latest, true, ts.ScriptKind.TS);
}

function splice(source: string, at: number, text: string): string {
  return `${source.slice(0, at)}${text}${source.slice(at)}`;
}

function specifierOf(node: ts.ExportDeclaration): string | undefined {
  const { moduleSpecifier } = node;

  return moduleSpecifier && ts.isStringLiteral(moduleSpecifier) ? moduleSpecifier.text : undefined;
}

export function addSortedExport({ path, source, statement, specifier }: ExportEdit): string {
  const file = parse(path, source);
  const exports = file.statements.filter(ts.isExportDeclaration);

  if (exports.some((node) => specifierOf(node) === specifier)) {
    throw new CliError(`${path} already re-exports ${specifier}.`);
  }

  const next = exports.find((node) => (specifierOf(node) ?? '') > specifier);
  if (next) {
    return splice(source, next.getStart(file), `${statement}\n`);
  }

  return `${source.trimEnd()}\n${statement}\n`;
}

function importsArrayOf(decorator: ts.Decorator): ts.ArrayLiteralExpression | undefined {
  const call = decorator.expression;
  if (!ts.isCallExpression(call) || !ts.isIdentifier(call.expression)) {
    return undefined;
  }
  const [options] = call.arguments;
  if (call.expression.text !== 'Module' || !options || !ts.isObjectLiteralExpression(options)) {
    return undefined;
  }

  const imports = options.properties
    .filter(ts.isPropertyAssignment)
    .find((property) => ts.isIdentifier(property.name) && property.name.text === 'imports');

  return imports && ts.isArrayLiteralExpression(imports.initializer)
    ? imports.initializer
    : undefined;
}

function findModuleImports(file: ts.SourceFile): ts.ArrayLiteralExpression | undefined {
  for (const statement of file.statements.filter(ts.isClassDeclaration)) {
    for (const decorator of ts.getDecorators(statement) ?? []) {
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
  const file = parse(path, source);
  const imports = findModuleImports(file);

  if (!imports) {
    throw new CliError(`${path} has no @Module({ imports: [...] }) to register ${moduleName} in.`);
  }
  if (imports.elements.some((element) => element.getText(file) === moduleName)) {
    throw new CliError(`${path} already registers ${moduleName}.`);
  }

  const last = imports.elements.at(-1);
  const withModule = last
    ? splice(source, last.end, `, ${moduleName}`)
    : splice(source, imports.elements.pos, moduleName);
  const lastImport = file.statements.findLast(ts.isImportDeclaration);

  return splice(
    withModule,
    lastImport?.end ?? 0,
    `\nimport { ${moduleName} } from '${importPath}';`,
  );
}
