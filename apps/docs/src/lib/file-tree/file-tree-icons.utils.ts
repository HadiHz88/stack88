import { icons } from '@iconify-json/simple-icons';

import {
  FILE_TREE_GLYPH_FILES,
  FILE_TREE_GLYPH_GRID,
  FILE_TREE_GLYPHS,
  FILE_TREE_LOGOS,
} from './file-tree.constants';

function colorStyle(color: string | undefined): string {
  return color ? ` style="color:${color}"` : '';
}

function glyph(shape: keyof typeof FILE_TREE_GLYPHS, className: string, color?: string): string {
  const box = `0 0 ${FILE_TREE_GLYPH_GRID} ${FILE_TREE_GLYPH_GRID}`;
  return `<svg aria-hidden="true" class="${className}" fill="currentColor"${colorStyle(color)} viewBox="${box}"><path d="${FILE_TREE_GLYPHS[shape]}"/></svg>`;
}

function logo(name: string, color: string | undefined): string {
  const icon = icons.icons[name];
  if (!icon) {
    throw new Error(`[file-tree] Simple Icons has no "${name}".`);
  }
  const size = `${icon.width ?? icons.width} ${icon.height ?? icons.height}`;
  return `<svg aria-hidden="true" class="file-tree-icon" fill="currentColor"${colorStyle(color)} viewBox="0 0 ${size}">${icon.body}</svg>`;
}

export function caretIcon(): string {
  return glyph('caret', 'file-tree-caret');
}

// Both states are drawn and the stylesheet shows the one that matches the folder.
export function folderIcon(): string {
  return (
    glyph('folder', 'file-tree-icon file-tree-folder file-tree-closed') +
    glyph('folderOpen', 'file-tree-icon file-tree-folder file-tree-open')
  );
}

export function fileIcon(name: string): string {
  const drawn = FILE_TREE_GLYPH_FILES.find((candidate) => name.endsWith(candidate.ends));
  if (drawn) {
    return glyph(drawn.glyph, 'file-tree-icon', drawn.color);
  }
  const match = FILE_TREE_LOGOS.find((candidate) => name.endsWith(candidate.ends));
  if (!match) {
    return glyph('file', 'file-tree-icon');
  }
  return logo(match.logo, 'color' in match ? match.color : undefined);
}
