import { createContext } from 'react';

import type { TableLabels } from './table.types.js';

export const TableLabelsContext = createContext<TableLabels | null>(null);
