const UPPER_SNAKE_PATTERN = /^[A-Z][A-Z0-9_]+$/;
const CONSTANTS_NAME_PATTERN = /^[A-Z][A-Z0-9_]*$/;

const ROLE_FILE_PATTERN =
  /[.](?:service|controller|module|guard|pipe|filter|interceptor|middleware|health-indicator|probe|factory|setup|api|queries|error|mapper)[.]tsx?$/;

const CLASS_ONLY_ROLE_PATTERN =
  /[.](?:service|controller|module|guard|pipe|filter|interceptor|middleware|health-indicator|probe|error)[.]tsx?$/;

const MAPPER_FILE_PATTERN = /[.]mapper[.]tsx?$/;
const MAPPER_NAME_PATTERN = /^to[A-Z]/;
const CONSTANTS_FILE_PATTERN = /[.]constants[.]tsx?$/;
const TYPES_FILE_PATTERN = /[.]types[.]tsx?$/;

const SPEC_FILE_PATTERN = /[.](?:spec|test)[.]tsx?$/;
const ENV_ALLOWED_PATTERN = /(?:^|[/\\])(?:env[.]ts|vite[.]config[.]ts)$/;

// Any variants (`sm:`, `[&>p]:`) in front of a size, line height, tracking, face or weight utility.
// `font-mono` stays allowed: it marks a machine string inside text whose size is already set.
const RAW_TYPOGRAPHY_PATTERN =
  /^(?:\S+:)?!?(?:text-(?:(?:xs|sm|base|lg|[2-9]?xl)(?:\/\S+)?|\[[\d.]\S*\]\S*|\[(?:clamp|calc|min|max)\(\S*)|leading-\S+|tracking-\S+|font-(?:display|sans|thin|extralight|light|normal|medium|semibold|bold|extrabold|black|\d+|\[\S+\]))!?$/;

const ENDPOINT_DECORATOR = 'Endpoint';
const ROUTE_DECORATORS = new Set(['Get', 'Post', 'Put', 'Patch', 'Delete', 'HttpCode', 'Version']);

function isSpecFile(filename) {
  return SPEC_FILE_PATTERN.test(filename);
}

function isFunctionInit(init) {
  return (
    init !== null &&
    init !== undefined &&
    (init.type === 'ArrowFunctionExpression' || init.type === 'FunctionExpression')
  );
}

function isTypeOnlyImport(node) {
  if (node.importKind === 'type') {
    return true;
  }

  return (
    node.specifiers.length > 0 &&
    node.specifiers.every(
      (specifier) => specifier.type === 'ImportSpecifier' && specifier.importKind === 'type',
    )
  );
}

function isTypeOnlyExport(node) {
  if (node.exportKind === 'type') {
    return true;
  }

  if (node.declaration) {
    return (
      node.declaration.type === 'TSTypeAliasDeclaration' ||
      node.declaration.type === 'TSInterfaceDeclaration' ||
      node.declaration.type === 'TSModuleDeclaration'
    );
  }

  if (node.specifiers.length === 0) {
    return true;
  }

  return node.specifiers.every((specifier) => specifier.exportKind === 'type');
}

const noWildcardReexport = {
  meta: {
    type: 'problem',
    docs: {
      description: 'Disallow wildcard `export *` re-exports in favor of explicit named exports.',
    },
    messages: {
      forbidden:
        'Avoid wildcard re-exports; use explicit named exports (with inline `type` modifiers) instead.',
    },
    schema: [],
  },
  create(context) {
    return {
      ExportAllDeclaration(node) {
        context.report({ node, messageId: 'forbidden' });
      },
    };
  },
};

const noImportMetaEnv = {
  meta: {
    type: 'problem',
    docs: {
      description: 'Disallow reading `import.meta.env` outside validated `env.ts` modules.',
    },
    messages: {
      forbidden:
        'Do not read `import.meta.env` outside `env.ts`; import the validated `env` module instead.',
    },
    schema: [],
  },
  create(context) {
    const filename = context.filename ?? '';

    if (isSpecFile(filename) || ENV_ALLOWED_PATTERN.test(filename)) {
      return {};
    }

    return {
      MemberExpression(node) {
        if (
          node.object.type === 'MetaProperty' &&
          node.object.meta.name === 'import' &&
          node.object.property.name === 'meta' &&
          !node.computed &&
          node.property.type === 'Identifier' &&
          node.property.name === 'env'
        ) {
          context.report({ node, messageId: 'forbidden' });
        }
      },
    };
  },
};

const roleFilePurity = {
  meta: {
    type: 'problem',
    docs: {
      description:
        'Enforce strict declaration purity inside `*.constants.ts(x)` and `*.types.ts(x)`.',
    },
    messages: {
      constantsOnlyConst:
        '`*.constants.ts` files may only contain `const` declarations (move helpers to `*.utils.ts` and types to `*.types.ts`).',
      constantsNoFunction:
        '`*.constants.ts` files must not define functions; move helpers to `*.utils.ts`.',
      constantsUpperSnake:
        'Constants in `*.constants.ts` must use `UPPER_SNAKE_CASE` (found `{{name}}`).',
      typesOnlyTypes:
        '`*.types.ts` files may only contain type declarations, module augmentations, and `import type` statements.',
    },
    schema: [],
  },
  create(context) {
    const filename = context.filename ?? '';

    if (isSpecFile(filename)) {
      return {};
    }

    const isConstantsFile = CONSTANTS_FILE_PATTERN.test(filename);
    const isTypesFile = TYPES_FILE_PATTERN.test(filename);

    if (!isConstantsFile && !isTypesFile) {
      return {};
    }

    return {
      Program(program) {
        for (const statement of program.body) {
          if (isConstantsFile) {
            checkConstantsStatement(context, statement);
          } else {
            checkTypesStatement(context, statement);
          }
        }
      },
    };
  },
};

function checkConstantsStatement(context, statement) {
  if (statement.type === 'ImportDeclaration') {
    return;
  }

  const declaration =
    statement.type === 'ExportNamedDeclaration' ? statement.declaration : statement;

  if (!declaration) {
    return;
  }

  if (declaration.type !== 'VariableDeclaration' || declaration.kind !== 'const') {
    context.report({ node: statement, messageId: 'constantsOnlyConst' });
    return;
  }

  for (const declarator of declaration.declarations) {
    if (isFunctionInit(declarator.init)) {
      context.report({ node: declarator, messageId: 'constantsNoFunction' });
      continue;
    }

    if (declarator.id.type === 'Identifier' && !CONSTANTS_NAME_PATTERN.test(declarator.id.name)) {
      context.report({
        node: declarator.id,
        messageId: 'constantsUpperSnake',
        data: { name: declarator.id.name },
      });
    }
  }
}

function checkTypesStatement(context, statement) {
  if (statement.type === 'ImportDeclaration') {
    if (!isTypeOnlyImport(statement)) {
      context.report({ node: statement, messageId: 'typesOnlyTypes' });
    }
    return;
  }

  if (
    statement.type === 'TSTypeAliasDeclaration' ||
    statement.type === 'TSInterfaceDeclaration' ||
    statement.type === 'TSModuleDeclaration'
  ) {
    return;
  }

  if (statement.type === 'ExportNamedDeclaration' && isTypeOnlyExport(statement)) {
    return;
  }

  context.report({ node: statement, messageId: 'typesOnlyTypes' });
}

const noInlineDefsInRoleFiles = {
  meta: {
    type: 'problem',
    docs: {
      description:
        'Disallow inline types, UPPER_SNAKE_CASE constants, and helper functions inside behavioral role files.',
    },
    messages: {
      noInlineType: 'Extract type declarations out of role files into a sibling `*.types.ts` file.',
      noInlineConstant:
        'Extract `{{name}}` out of this role file into a sibling `*.constants.ts` file.',
      noInlineHelper:
        'Extract helper function `{{name}}` into a sibling `*.utils.ts` file or a dedicated class.',
      mapperName: 'Name mapper `{{name}}` `to<Target>`, after the response it returns.',
    },
    schema: [],
  },
  create(context) {
    const filename = context.filename ?? '';

    if (isSpecFile(filename) || !ROLE_FILE_PATTERN.test(filename)) {
      return {};
    }

    const isClassOnlyRole = CLASS_ONLY_ROLE_PATTERN.test(filename);
    const isMapper = MAPPER_FILE_PATTERN.test(filename);

    return {
      Program(program) {
        for (const statement of program.body) {
          const isExported = statement.type === 'ExportNamedDeclaration';
          const declaration = isExported ? statement.declaration : statement;

          if (!declaration) {
            continue;
          }

          if (
            declaration.type === 'TSTypeAliasDeclaration' ||
            declaration.type === 'TSInterfaceDeclaration'
          ) {
            context.report({ node: statement, messageId: 'noInlineType' });
            continue;
          }

          if (declaration.type === 'FunctionDeclaration') {
            const name = declaration.id?.name ?? 'anonymous';

            if (!isExported || isClassOnlyRole) {
              context.report({ node: statement, messageId: 'noInlineHelper', data: { name } });
            } else if (isMapper && !MAPPER_NAME_PATTERN.test(name)) {
              context.report({ node: statement, messageId: 'mapperName', data: { name } });
            }
            continue;
          }

          if (declaration.type === 'VariableDeclaration') {
            for (const declarator of declaration.declarations) {
              if (declarator.id.type !== 'Identifier') {
                continue;
              }

              const { name } = declarator.id;

              if (UPPER_SNAKE_PATTERN.test(name)) {
                context.report({
                  node: declarator,
                  messageId: 'noInlineConstant',
                  data: { name },
                });
              } else if (isFunctionInit(declarator.init) && (!isExported || isClassOnlyRole)) {
                context.report({
                  node: declarator,
                  messageId: 'noInlineHelper',
                  data: { name },
                });
              } else if (
                isFunctionInit(declarator.init) &&
                isMapper &&
                !MAPPER_NAME_PATTERN.test(name)
              ) {
                context.report({ node: declarator, messageId: 'mapperName', data: { name } });
              }
            }
          }
        }
      },
    };
  },
};

function decoratorName({ expression }) {
  const callee = expression.type === 'CallExpression' ? expression.callee : expression;

  return callee.type === 'Identifier' ? callee.name : undefined;
}

function findDecorator(node, name) {
  return node.decorators?.find((decorator) => decoratorName(decorator) === name);
}

function setsControllerPath({ expression }) {
  const options = expression.type === 'CallExpression' ? expression.arguments[0] : undefined;

  if (options?.type !== 'ObjectExpression') {
    return options !== undefined;
  }

  return options.properties.some(
    (property) =>
      property.type !== 'Property' || (property.key.name ?? property.key.value) === 'path',
  );
}

const endpointOwnsRoute = {
  meta: {
    type: 'problem',
    docs: {
      description:
        'Keep the method, path, version and status of an `@Endpoint` handler in its contract only.',
    },
    messages: {
      controllerPath:
        'Use `@Controller()` without a path: `@Endpoint` serves the full path of its contract, so a prefix here is added twice.',
      duplicateRoute:
        'Remove `@{{name}}`: `@Endpoint` takes the method, path, version and status from the contract.',
    },
    schema: [],
  },
  create(context) {
    function checkClass(node) {
      const endpoints = node.body.body.filter((member) =>
        findDecorator(member, ENDPOINT_DECORATOR),
      );

      if (endpoints.length === 0) {
        return;
      }

      const controller = findDecorator(node, 'Controller');

      if (controller && setsControllerPath(controller)) {
        context.report({ node: controller, messageId: 'controllerPath' });
      }

      for (const decorator of endpoints.flatMap((endpoint) => endpoint.decorators)) {
        const name = decoratorName(decorator);

        if (ROUTE_DECORATORS.has(name)) {
          context.report({ node: decorator, messageId: 'duplicateRoute', data: { name } });
        }
      }
    }

    return { ClassDeclaration: checkClass, ClassExpression: checkClass };
  },
};

const noRawTypography = {
  meta: {
    type: 'problem',
    docs: {
      description:
        'Keep text styles in the `type-<role>` utilities of `@project-manager/tailwind-config`.',
    },
    messages: {
      forbidden:
        'Replace `{{name}}` with a text role: `<Text variant="…">`, or a `type-<role>` class where `Text` does not fit.',
    },
    schema: [],
  },
  create(context) {
    if (isSpecFile(context.filename ?? '')) {
      return {};
    }

    function check(node, value) {
      const name = value.split(/\s+/).find((token) => RAW_TYPOGRAPHY_PATTERN.test(token));

      if (name) {
        context.report({ node, messageId: 'forbidden', data: { name } });
      }
    }

    return {
      Literal(node) {
        if (typeof node.value === 'string') {
          check(node, node.value);
        }
      },
      TemplateElement(node) {
        check(node, node.value.raw);
      },
    };
  },
};

export default {
  meta: {
    name: 'arch',
  },
  rules: {
    'no-wildcard-reexport': noWildcardReexport,
    'no-import-meta-env': noImportMetaEnv,
    'role-file-purity': roleFilePurity,
    'no-inline-defs-in-role-files': noInlineDefsInRoleFiles,
    'endpoint-owns-route': endpointOwnsRoute,
    'no-raw-typography': noRawTypography,
  },
};
