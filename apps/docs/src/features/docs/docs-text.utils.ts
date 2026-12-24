import { REPOSITORY_URL, SITE_URL } from '~/lib/site.constants';
import { resolveStartRoutes } from '~/lib/start-routes/start-routes-text.utils';

import {
  LESSON_CALLOUT_LABELS,
  LESSON_CHANGE_LABELS,
  LLMS_FULL_PATH,
  LLMS_INDEX_PATH,
  ROOT_LINK_PATTERN,
} from './docs-text.constants';
import type { DocsIndexPage, DocsTextPage, DocsTextSite } from './docs-text.types';
import { UI_ID_PREFIX } from './docs.constants';
import { docsPath, groupDocs, sortDocs } from './docs.utils';
import type { Lesson, LessonStep } from './lesson.types';

function joinBlocks(blocks: readonly (string | undefined)[]): string {
  return blocks.filter(Boolean).join('\n\n');
}

function stepText(step: LessonStep, index: number): string {
  const changes = step.changes.map(([sign, text]) => `- ${LESSON_CHANGE_LABELS[sign]}: ${text}`);
  return joinBlocks([
    `### ${index + 1}. ${step.title}`,
    ...step.body,
    step.callout && `${LESSON_CALLOUT_LABELS[step.callout.kind]}: ${step.callout.text}`,
    changes.join('\n'),
  ]);
}

function lessonText(lesson: Lesson): string {
  return joinBlocks([
    `## Illustrated walkthrough: ${lesson.title}`,
    `The page shows these steps as an animated diagram. ${lesson.caption}`,
    ...lesson.steps.map(stepText),
  ]);
}

function pageText(page: DocsTextPage, npmAvailable: boolean): string {
  return joinBlocks([
    `# ${page.title}`,
    `> ${page.description}`,
    `Source: ${SITE_URL}${docsPath(page.id)}`,
    resolveStartRoutes(page.body, npmAvailable)
      .replaceAll(ROOT_LINK_PATTERN, `](${SITE_URL}/`)
      .trim(),
    page.lesson && lessonText(page.lesson),
    page.extra,
  ]);
}

// The format of https://llmstxt.org: a title, a summary, then one list of links per section.
export function renderLlmsIndex(site: DocsTextSite, pages: readonly DocsIndexPage[]): string {
  const sections = groupDocs(pages).map(({ section, pages: grouped }) => {
    const links = grouped.map(
      ({ id, title, description }) => `- [${title}](${SITE_URL}${docsPath(id)}): ${description}`,
    );
    const area = grouped.some(({ id }) => id.startsWith(UI_ID_PREFIX)) ? 'UI: ' : '';
    return joinBlocks([`## ${area}${section}`, links.join('\n')]);
  });
  const text = joinBlocks([
    `# ${site.name}`,
    `> ${site.summary}`,
    `Every page below is also in one plain-text file: [the full documentation](${SITE_URL}${LLMS_FULL_PATH}).`,
    ...sections,
    `## Project`,
    `- [Source code](${REPOSITORY_URL}): the template's repository on GitHub\n- [Changelog](${SITE_URL}/changelog/): every release of the template, newest first`,
  ]);
  return `${text}\n`;
}

export function renderLlmsFull(
  site: DocsTextSite,
  pages: readonly DocsTextPage[],
  npmAvailable: boolean,
): string {
  const text = joinBlocks([
    `# ${site.name} documentation`,
    `> ${site.summary}`,
    `The full text of every docs page. The index is at ${SITE_URL}${LLMS_INDEX_PATH}.`,
    ...sortDocs(pages).map((page) => pageText(page, npmAvailable)),
  ]);
  return `${text}\n`;
}
