import {
  FILE_TREE_COLUMN_GAP,
  FILE_TREE_FOLDER_SUFFIX,
  FILE_TREE_INDENT,
} from './file-tree.constants';
import type { FileTreeNode } from './file-tree.types';

function parseLine(line: string): { depth: number; node: FileTreeNode } {
  const text = line.trimStart();
  const [name = '', ...note] = text.trimEnd().split(FILE_TREE_COLUMN_GAP);
  return {
    depth: Math.floor((line.length - text.length) / FILE_TREE_INDENT),
    node: {
      name,
      note: note.join(' '),
      folder: name.endsWith(FILE_TREE_FOLDER_SUFFIX),
      children: [],
    },
  };
}

// One entry per line, nested by indentation: `  notes.api.ts    one function per endpoint`.
export function parseFileTree(source: string): FileTreeNode[] {
  const roots: FileTreeNode[] = [];
  // The open folder at each depth, so a line finds its parent one level up.
  const open: FileTreeNode[] = [];

  for (const line of source.split('\n').filter((candidate) => candidate.trim() !== '')) {
    const { depth, node } = parseLine(line);
    // A line indented further than its parent's children still belongs to that parent.
    open.length = Math.min(depth, open.length);
    const parent = open.at(-1);
    if (parent) {
      parent.folder = true;
      parent.children.push(node);
    } else {
      roots.push(node);
    }
    open.push(node);
  }
  return roots;
}
