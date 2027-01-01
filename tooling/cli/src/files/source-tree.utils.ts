import type { SourceFile } from 'typescript/ast';
import { API, ScriptKind } from 'typescript/sync';

// TypeScript 7 parses in its native compiler process, so every read of the tree happens inside
// `read`, before the process is closed.
export function parse<T>(path: string, source: string, read: (file: SourceFile) => T): T {
  const scriptKind = path.endsWith('.tsx') ? ScriptKind.TSX : ScriptKind.TS;
  const api = new API();
  try {
    return read(api.createSourceFile(path, source, { scriptKind }).sourceFile);
  } finally {
    api.close();
  }
}

export function splice(source: string, at: number, text: string): string {
  return `${source.slice(0, at)}${text}${source.slice(at)}`;
}
