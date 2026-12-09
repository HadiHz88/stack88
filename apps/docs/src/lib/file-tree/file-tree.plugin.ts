import { parseFileTree } from './file-tree-parse.utils';
import { renderFileTree } from './file-tree-render.utils';
import { FILE_TREE_LANGUAGE } from './file-tree.constants';
import type { FileTreeCode, FileTreeContext } from './file-tree.types';

// Turns every ```tree fence into a file tree at build time. It runs on the markdown tree, before
// the highlighter looks at code blocks, and leaves raw HTML that the processor writes out as is.
export const FILE_TREE_PLUGIN = {
  name: 'file-tree',
  code(node: FileTreeCode, context: FileTreeContext): void {
    if (node.lang === FILE_TREE_LANGUAGE) {
      context.replaceNode(node, { type: 'html', value: renderFileTree(parseFileTree(node.value)) });
    }
  },
};
