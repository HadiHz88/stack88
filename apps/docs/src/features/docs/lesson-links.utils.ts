import { isoBadge } from '~/lib/iso/iso-label.utils';
import { isoCable, isoCableShadows, isoPacket, packetPosition } from '~/lib/iso/iso-link.utils';
import { clamp01, easeInOut, windowPhase } from '~/lib/iso/iso-math.utils';
import { ISO_CABLE, ISO_HALF } from '~/lib/iso/iso.constants';
import type { IsoLabel } from '~/lib/iso/iso.types';

import { LESSON_BLOCK_GLYPH, LESSON_BLOCK_REACH, LESSON_PACKET_STAGGER } from './lesson.constants';
import type { Lesson, LessonFlow, LessonLine, LessonLinks, LessonMoment } from './lesson.types';

function lessonLines(lesson: Lesson): Map<string, LessonLine> {
  const anchors = new Map(
    lesson.entities.map(
      (entity) => [entity.id, [entity.at[0], entity.at[1], entity.z + ISO_CABLE.Z]] as const,
    ),
  );
  const lines = new Map<string, LessonLine>();
  for (const link of lesson.links) {
    const from = anchors.get(link.from);
    const to = anchors.get(link.to);
    if (from && to) {
      lines.set(link.id, { from, to, width: link.width });
    }
  }
  return lines;
}

function packet(flow: LessonFlow, { from, to }: LessonLine, progress: number): string {
  if (!flow.blocked) {
    return isoPacket(from, to, progress, { tone: flow.tone, reverse: flow.reverse });
  }
  // Out to the block and back, turning red at the turn.
  const reach = Math.sin(progress * Math.PI) * LESSON_BLOCK_REACH;
  const tone = progress < ISO_HALF ? flow.tone : 'bad';
  return isoPacket(from, to, reach, { tone, reverse: flow.reverse });
}

function flowPackets(flow: LessonFlow, line: LessonLine, t: number): string[] {
  const phase = windowPhase(t, flow.during[0], flow.during[1]);
  if (phase === undefined) {
    return [];
  }
  const stretch = 1 + LESSON_PACKET_STAGGER * (flow.count - 1);
  return Array.from({ length: flow.count }, (_, index) => {
    const local = clamp01(phase * stretch - index * LESSON_PACKET_STAGGER);
    return local > 0 && local < 1 ? packet(flow, line, easeInOut(local)) : '';
  });
}

// The verdict stays on the link from the moment the packet hits it until the cycle ends.
function blockBadge(flow: LessonFlow, line: LessonLine, moment: LessonMoment): IsoLabel[] {
  const hit = (flow.during[0] + flow.during[1]) / 2;
  if (!flow.blocked || (!moment.still && moment.t < hit)) {
    return [];
  }
  const spot = packetPosition(line.from, line.to, LESSON_BLOCK_REACH);
  return [isoBadge(spot, LESSON_BLOCK_GLYPH, 'bad')];
}

export function lessonLinks(lesson: Lesson, moment: LessonMoment): LessonLinks {
  const lines = lessonLines(lesson);
  const drawn = moment.step.links.flatMap((link) => {
    const line = lines.get(link.id);
    return line ? [{ ...line, tone: link.tone }] : [];
  });
  const flows = moment.step.flows.flatMap((flow) => {
    const line = lines.get(flow.link);
    return line ? [{ flow, line }] : [];
  });
  const shadows = isoCableShadows(drawn.map((line) => [line.from, line.to]));

  return {
    shadows: drawn.length > 0 ? [{ svg: shadows, pts: [] }] : [],
    cables: drawn.map((line) =>
      isoCable(line.from, line.to, {
        width: line.width,
        tone: line.tone,
        halo: line.tone !== 'idle',
      }),
    ),
    packets: moment.still
      ? []
      : flows.flatMap(({ flow, line }) => flowPackets(flow, line, moment.t)),
    badges: flows.flatMap(({ flow, line }) => blockBadge(flow, line, moment)),
  };
}
