import type { CHANGELOG_LANES } from './changelog.constants';

export type LaneId = (typeof CHANGELOG_LANES)[number]['id'];

export type ChangeLink = { label: string; url: string };

export type Change = {
  type: string;
  scope?: string;
  lane: LaneId;
  text: string;
  pr?: ChangeLink;
  commit?: ChangeLink;
};

export type Release = {
  version: string;
  date: string;
  url?: string;
  changes: Change[];
};
