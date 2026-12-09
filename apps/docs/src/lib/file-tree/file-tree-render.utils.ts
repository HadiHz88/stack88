import { caretIcon, fileIcon, folderIcon } from './file-tree-icons.utils';
import {
  FILE_TREE_HTML_ESCAPES,
  FILE_TREE_HTML_SPECIAL,
  FILE_TREE_INLINE_CODE,
  FILE_TREE_STEP_CH,
} from './file-tree.constants';
import type { FileTreeNode } from './file-tree.types';

function escapeHtml(text: string): string {
  return text.replaceAll(
    FILE_TREE_HTML_SPECIAL,
    (character) => FILE_TREE_HTML_ESCAPES[character] ?? '',
  );
}

// The widest a name reaches, in `ch`, counting the levels that push it in.
function widestName(nodes: readonly FileTreeNode[], depth: number): number {
  return Math.max(
    0,
    ...nodes.map((node) =>
      Math.max(depth * FILE_TREE_STEP_CH + node.name.length, widestName(node.children, depth + 1)),
    ),
  );
}

function hasNote(nodes: readonly FileTreeNode[]): boolean {
  return nodes.some((node) => node.note !== '' || hasNote(node.children));
}

function renderRow(node: FileTreeNode, depth: number, opens: boolean): string {
  const caret = opens ? caretIcon() : '<span class="file-tree-caret"></span>';
  const icon = node.folder ? folderIcon() : fileIcon(node.name);
  const name = `<span class="file-tree-name">${escapeHtml(node.name)}</span>`;
  const note = node.note
    ? `<span class="file-tree-note">${escapeHtml(node.note).replaceAll(FILE_TREE_INLINE_CODE, '<code>$1</code>')}</span>`
    : '';
  return `<span class="file-tree-entry" style="--file-tree-depth:${depth}">${caret}${icon}${name}</span>${note}`;
}

function renderNode(node: FileTreeNode, depth: number): string {
  const kind = node.folder ? 'file-tree-item is-folder' : 'file-tree-item';
  if (node.children.length === 0) {
    return `<li class="${kind}"><div class="file-tree-row">${renderRow(node, depth, false)}</div></li>`;
  }
  const row = `<summary class="file-tree-row">${renderRow(node, depth, true)}</summary>`;
  return `<li class="${kind}"><details open>${row}${renderList(node.children, depth + 1)}</details></li>`;
}

function renderList(nodes: readonly FileTreeNode[], depth: number): string {
  return `<ul class="file-tree-list">${nodes.map((node) => renderNode(node, depth)).join('')}</ul>`;
}

// A folder with entries is a native <details>, open at first, so it folds without a script.
export function renderFileTree(nodes: readonly FileTreeNode[]): string {
  const noted = hasNote(nodes) ? ' has-notes' : '';
  const style = `--file-tree-names:${widestName(nodes, 0)};--file-tree-step:${FILE_TREE_STEP_CH}`;
  return `<figure class="file-tree${noted}" style="${style}">${renderList(nodes, 0)}</figure>`;
}
