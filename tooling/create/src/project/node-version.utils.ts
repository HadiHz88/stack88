import { PROJECT_NODE_MAJOR } from './project.constants.js';

export function hasProjectNode(version: string): boolean {
  return Number.parseInt(version, 10) === PROJECT_NODE_MAJOR;
}
