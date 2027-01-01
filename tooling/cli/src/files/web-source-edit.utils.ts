import {
  isArrayLiteralExpression,
  isAsExpression,
  isIdentifier,
  isImportDeclaration,
  isJsxAttribute,
  isJsxElement,
  isJsxSelfClosingElement,
  isNamedImports,
  isObjectLiteralExpression,
  isPropertyAssignment,
  isSatisfiesExpression,
  isStringLiteral,
  isVariableStatement,
  type ArrayLiteralExpression,
  type Expression,
  type JsxSelfClosingElement,
  type Node,
  type ObjectLiteralExpression,
  type SourceFile,
} from 'typescript/ast';

import { CliError } from '../cli/cli.error.js';
import { NAV_ICON, NAV_LINK_BEFORE } from './source-edit.constants.js';
import type { I18nNamespaceEdit, Insertion, NavLinkEdit } from './source-edit.types.js';
import { parse, splice } from './source-tree.utils.js';

// Positions come from the original source, so the last insertion goes in first.
function insertAll(source: string, insertions: readonly Insertion[]): string {
  return insertions
    .toSorted((a, b) => b.at - a.at)
    .reduce((text, insertion) => splice(text, insertion.at, insertion.text), source);
}

function afterImports(file: SourceFile, statements: readonly string[]): Insertion {
  const last = file.statements.findLast(isImportDeclaration);

  return { at: last?.end ?? 0, text: statements.map((statement) => `\n${statement}`).join('') };
}

function appendTo(
  list: ArrayLiteralExpression | ObjectLiteralExpression,
  entry: string,
): Insertion {
  const last = isArrayLiteralExpression(list) ? list.elements.at(-1) : list.properties.at(-1);

  return last ? { at: last.end, text: `, ${entry}` } : { at: list.end - 1, text: entry };
}

function withoutAssertions(expression: Expression | undefined): Expression | undefined {
  return expression && (isAsExpression(expression) || isSatisfiesExpression(expression))
    ? withoutAssertions(expression.expression)
    : expression;
}

function constant(file: SourceFile, name: string): Expression | undefined {
  const declarations = file.statements
    .filter(isVariableStatement)
    .flatMap((statement) => [...statement.declarationList.declarations]);

  return withoutAssertions(
    declarations.find((node) => isIdentifier(node.name) && node.name.text === name)?.initializer,
  );
}

function localeResources(file: SourceFile, locale: string): ObjectLiteralExpression | undefined {
  const resources = constant(file, 'I18N_RESOURCES');
  if (!resources || !isObjectLiteralExpression(resources)) {
    return undefined;
  }
  const entry = resources.properties
    .filter(isPropertyAssignment)
    .find(({ name }) => (isIdentifier(name) || isStringLiteral(name)) && name.text === locale);

  return entry && isObjectLiteralExpression(entry.initializer) ? entry.initializer : undefined;
}

export function addI18nNamespace({ path, source, names, locales }: I18nNamespaceEdit): string {
  const { scope, domain } = names;
  const catalogs = locales.map((locale) => ({
    locale,
    // A region tag such as pt-BR is no identifier.
    identifier: `${locale.replaceAll('-', '')}${domain.pascal}`,
  }));

  return parse(path, source, (file) => {
    const namespaces = constant(file, 'I18N_NAMESPACES');
    if (!namespaces || !isArrayLiteralExpression(namespaces)) {
      throw new CliError(`${path} has no I18N_NAMESPACES array to add ${domain.kebab} to.`);
    }

    const resources = catalogs.map(({ locale, identifier }) => {
      const entry = localeResources(file, locale);
      if (!entry) {
        throw new CliError(
          `${path} has no "${locale}" in I18N_RESOURCES to add ${domain.kebab} to.`,
        );
      }

      return appendTo(entry, `'${domain.kebab}': ${identifier}`);
    });
    const imports = catalogs.map(
      ({ locale, identifier }) =>
        `import ${identifier} from '${scope}/i18n/locales/${locale}/${domain.kebab}.json';`,
    );

    return insertAll(source, [
      afterImports(file, imports),
      appendTo(namespaces, `'${domain.kebab}'`),
      ...resources,
    ]);
  });
}

function findNode<T extends Node>(root: Node, matches: (node: Node) => node is T): T | undefined {
  return root.forEachChild((child) => (matches(child) ? child : findNode(child, matches)));
}

function linksTo(link: JsxSelfClosingElement, to: string): boolean {
  return link.attributes.properties
    .filter(isJsxAttribute)
    .some(
      ({ name, initializer }) =>
        isIdentifier(name) &&
        name.text === 'to' &&
        initializer !== undefined &&
        isStringLiteral(initializer) &&
        initializer.text === to,
    );
}

// Before the settings link, or last when the project has dropped it.
function navLinkPosition(file: SourceFile): number | undefined {
  const settings = findNode(
    file,
    (node): node is JsxSelfClosingElement =>
      isJsxSelfClosingElement(node) && linksTo(node, NAV_LINK_BEFORE),
  );
  const nav = findNode(file, isJsxElement);

  return settings?.getStart(file) ?? nav?.closingElement.getStart(file);
}

function iconImport(file: SourceFile, specifier: string): Insertion[] {
  const icons = file.statements
    .filter(isImportDeclaration)
    .find(
      ({ moduleSpecifier }) =>
        isStringLiteral(moduleSpecifier) && moduleSpecifier.text === specifier,
    )?.importClause?.namedBindings;

  if (!icons || !isNamedImports(icons)) {
    return [afterImports(file, [`import { ${NAV_ICON} } from '${specifier}';`])];
  }
  if (icons.elements.some((element) => element.name.text === NAV_ICON)) {
    return [];
  }

  return [{ at: icons.elements.pos, text: ` ${NAV_ICON},` }];
}

export function addNavLink({ path, source, names }: NavLinkEdit): string {
  const { scope, domain } = names;
  const link = `<HeaderNavLink
    icon={<${NAV_ICON} aria-hidden="true" />}
    label={t('title', { ns: '${domain.kebab}' })}
    to="/${domain.kebab}"
  />`;

  return parse(path, source, (file) => {
    const at = navLinkPosition(file);
    if (at === undefined) {
      throw new CliError(`${path} has no navigation to add a link to.`);
    }

    return insertAll(source, [...iconImport(file, `${scope}/ui/icons`), { at, text: `${link}\n` }]);
  });
}
