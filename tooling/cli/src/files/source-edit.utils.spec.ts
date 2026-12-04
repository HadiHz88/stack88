import { describe, expect, it } from 'vitest';

import { CliError } from '../cli/cli.error.js';
import { addSortedExport, registerNestModule } from './source-edit.utils.js';

const INDEX = `export { a } from './a.js';
export type { C } from './c.types.js';
`;

const APP_MODULE = `import { Module } from '@nestjs/common';

import { UsersModule } from './api/users/users.module.js';

@Module({
  imports: [
    UsersModule,
  ],
  providers: [],
})
export class AppModule {}
`;

describe('addSortedExport', () => {
  const edit = (specifier: string, source = INDEX) =>
    addSortedExport({
      path: 'index.ts',
      source,
      specifier,
      statement: `export { x } from '${specifier}';`,
    });

  it('inserts before the first module that sorts after it', () => {
    expect(edit('./b.js')).toBe(`export { a } from './a.js';
export { x } from './b.js';
export type { C } from './c.types.js';
`);
  });

  it('appends when it sorts last', () => {
    expect(edit('./d.js')).toMatch(/c\.types\.js';\nexport \{ x \} from '\.\/d\.js';\n$/);
  });

  it('starts an empty index', () => {
    expect(edit('./a.js', '')).toBe(`\nexport { x } from './a.js';\n`);
  });

  it('refuses a module it already re-exports', () => {
    expect(() => edit('./a.js')).toThrow(CliError);
  });
});

describe('registerNestModule', () => {
  const register = (source: string, moduleName = 'PostsModule') =>
    registerNestModule({
      path: 'app.module.ts',
      source,
      moduleName,
      importPath: './api/posts/posts.module.js',
    });

  it('imports the module and appends it to @Module imports', () => {
    const result = register(APP_MODULE);

    expect(result).toContain(
      `import { UsersModule } from './api/users/users.module.js';\nimport { PostsModule } from './api/posts/posts.module.js';`,
    );
    expect(result).toContain('UsersModule, PostsModule,\n  ]');
  });

  it('fills an empty imports array', () => {
    expect(register(APP_MODULE.replace('UsersModule,', ''))).toMatch(/imports: \[PostsModule\s*\]/);
  });

  it('refuses a module that is already registered', () => {
    expect(() => register(APP_MODULE, 'UsersModule')).toThrow(/already registers UsersModule/);
  });

  it('refuses a file without @Module imports', () => {
    expect(() => register('export class AppModule {}\n')).toThrow(/no @Module/);
  });
});
