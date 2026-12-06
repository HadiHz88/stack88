import {
  CHANGELOG_LANES,
  CHANGELOG_SECTION_TYPES,
  FALLBACK_LANE,
  FORK_HANDLE_HIGH,
  FORK_HANDLE_LOW,
  GRAPH_INSET,
  GRAPH_LANE_GAP,
  MERGE_HANDLE_FAR,
  MERGE_HANDLE_NEAR,
  SHORT_HASH_LENGTH,
} from './changelog.constants';
import type { Change, ChangeLink, LaneId, Release } from './changelog.types';

const RELEASE_HEADING = /^## \[?([^\]\s]+)\]?(?:\(([^)]+)\))? \((\d{4}-\d{2}-\d{2})\)/;
const SECTION_HEADING = /^### (.+)$/;
const CHANGE_LINE = /^\* (?:\*\*([^*]+?):\*\* )?(.+)$/;
const PR_LINK = /\s*\(\[#(\d+)\]\(([^)]+)\)\)/;
const COMMIT_LINK = /\s*\(\[([0-9a-f]{7,40})\]\(([^)]+)\)\)/;
const MARKDOWN_LINK = /\[([^\]]+)\]\([^)]+\)/g;
const CODE_SPAN = /(`[^`]+`)/;

export function laneOf(scope: string | undefined): LaneId {
  const lane = CHANGELOG_LANES.find((candidate) =>
    (candidate.scopes as readonly string[]).includes(scope ?? ''),
  );
  return lane?.id ?? FALLBACK_LANE;
}

function sectionType(heading: string): string {
  return (CHANGELOG_SECTION_TYPES as Record<string, string>)[heading] ?? heading.toLowerCase();
}

function takeLink(text: string, pattern: RegExp, label: (match: string) => string) {
  const match = pattern.exec(text);
  if (!match?.[1] || !match[2]) {
    return { text, link: undefined };
  }
  const link: ChangeLink = { label: label(match[1]), url: match[2] };
  return { text: text.replace(match[0], ''), link };
}

function parseChange(line: string, type: string): Change | undefined {
  const match = CHANGE_LINE.exec(line);
  if (!match?.[2]) {
    return undefined;
  }
  const scope = match[1];
  const withoutPr = takeLink(match[2], PR_LINK, (number) => `#${number}`);
  const withoutCommit = takeLink(withoutPr.text, COMMIT_LINK, (hash) =>
    hash.slice(0, SHORT_HASH_LENGTH),
  );
  return {
    type,
    ...(scope && { scope }),
    lane: laneOf(scope),
    text: withoutCommit.text.replace(MARKDOWN_LINK, '$1').trim(),
    ...(withoutPr.link && { pr: withoutPr.link }),
    ...(withoutCommit.link && { commit: withoutCommit.link }),
  };
}

function readRelease(line: string): Release | undefined {
  const match = RELEASE_HEADING.exec(line);
  if (!match?.[1] || !match[3]) {
    return undefined;
  }
  return { version: match[1], date: match[3], ...(match[2] && { url: match[2] }), changes: [] };
}

// Reads the CHANGELOG.md release-please writes: `## [version](compare) (date)` per release, a
// `###` heading per commit type, and one `* **scope:** subject ([#pr](…)) ([hash](…))` per change.
export function parseChangelog(markdown: string): Release[] {
  const releases: Release[] = [];
  let type = '';

  for (const line of markdown.split('\n')) {
    const release = readRelease(line);
    const section = SECTION_HEADING.exec(line)?.[1];
    const current = releases.at(-1);

    if (release) {
      releases.push(release);
      type = '';
    } else if (section) {
      type = sectionType(section.trim());
    } else if (current && type) {
      const change = parseChange(line, type);
      if (change) {
        current.changes.push(change);
      }
    }
  }

  return releases;
}

// The lanes a release touches, in graph order.
export function lanesOf(release: Release): LaneId[] {
  const used = new Set(release.changes.map((change) => change.lane));
  return CHANGELOG_LANES.map((lane) => lane.id).filter((id) => used.has(id));
}

// Splits a subject on inline code, so `kit` renders as code and the rest as text.
export function codeSegments(text: string): { code: boolean; value: string }[] {
  return text
    .split(CODE_SPAN)
    .filter(Boolean)
    .map((part) =>
      part.startsWith('`') && part.endsWith('`') && part.length > 1
        ? { code: true, value: part.slice(1, -1) }
        : { code: false, value: part },
    );
}

export const graphWidth = () => GRAPH_INSET * 2 + CHANGELOG_LANES.length * GRAPH_LANE_GAP;

export function laneX(lane: LaneId | 'main'): number {
  const index = CHANGELOG_LANES.findIndex((candidate) => candidate.id === lane);
  return GRAPH_INSET + (index + 1) * GRAPH_LANE_GAP;
}

// A lane rising from the bottom edge of a row into the release node at (mainX, nodeY).
export function mergePath(x: number, height: number, nodeY: number): string {
  return `M ${x} ${height} C ${x} ${nodeY + MERGE_HANDLE_NEAR}, ${GRAPH_INSET} ${nodeY + MERGE_HANDLE_FAR}, ${GRAPH_INSET} ${nodeY}`;
}

// A lane leaving the release line at the bottom of a row and climbing to the top edge.
export function forkPath(x: number, height: number): string {
  return `M ${GRAPH_INSET} ${height} C ${GRAPH_INSET} ${height * FORK_HANDLE_LOW}, ${x} ${height * FORK_HANDLE_HIGH}, ${x} 0`;
}

export function laneColor(lane: LaneId): string {
  return CHANGELOG_LANES.find((candidate) => candidate.id === lane)?.color ?? '';
}
