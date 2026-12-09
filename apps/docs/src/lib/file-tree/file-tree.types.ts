export type FileTreeNode = {
  name: string;
  note: string;
  folder: boolean;
  children: FileTreeNode[];
};

// As much of Sätteri's code node and plugin context as the plugin uses.
export type FileTreeCode = {
  lang?: string | null;
  value: string;
};

export type FileTreeContext = {
  replaceNode: (node: FileTreeCode, replacement: { type: 'html'; value: string }) => void;
};
