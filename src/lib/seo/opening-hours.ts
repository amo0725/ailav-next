import type { Hours, HoursBlock } from '@/lib/content/types';

/* ── Opening hours for schema.org ──────────────────────────────
 * The admin stores opening hours as free text, e.g. 「週五、週六」 and
 * 「18:30 – 21:00」. These helpers turn that text into structured data
 * so search engines always show the same hours as the site.
 *
 * Anything unclear returns null. Publishing no hours is better than
 * publishing wrong ones: customers may travel on the strength of them.
 * ───────────────────────────────────────────────────────────── */

const WEEK = [
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
  'Sunday',
] as const;

export type Weekday = (typeof WEEK)[number];
export type TimeRange = { opens: string; closes: string };
export type OpeningHoursSpec = TimeRange & {
  '@type': 'OpeningHoursSpecification';
  dayOfWeek: Weekday[];
};

const DAY_INDEX: Readonly<Record<string, number>> = {
  一: 0, 二: 1, 三: 2, 四: 3, 五: 4, 六: 5, 日: 6, 天: 6,
};

const PREFIX = '(?:週|周|星期|禮拜)';
const DAY = '[一二三四五六日天]';
const DASH = '[-–—~～〜至到]';

const EVERY_DAY = /^(?:每天|每日|天天)$/;
const STARTS_WITH_PREFIX = new RegExp(`^${PREFIX}`);
const DAY_RANGE = new RegExp(`^${PREFIX}?(${DAY})${DASH}${PREFIX}?(${DAY})$`);
const DAY_LIST = new RegExp(`^${PREFIX}?(${DAY}+)$`);
const SPACED_DASH = new RegExp(`\\s*(${DASH})\\s*`, 'g');
const TIME_RANGE = new RegExp(
  `^(\\d{1,2})[:：](\\d{2})\\s*${DASH}\\s*(\\d{1,2})[:：](\\d{2})$`
);

function expandDays(token: string): number[] | null {
  const range = token.match(DAY_RANGE);
  if (range) {
    const from = DAY_INDEX[range[1]];
    const length = ((DAY_INDEX[range[2]] - from + 7) % 7) + 1;
    return Array.from({ length }, (_, i) => (from + i) % 7);
  }
  const list = token.match(DAY_LIST);
  return list ? [...list[1]].map((day) => DAY_INDEX[day]) : null;
}

export function parseDays(text: string): Weekday[] | null {
  const trimmed = text.trim();
  if (EVERY_DAY.test(trimmed)) return [...WEEK];
  if (!STARTS_WITH_PREFIX.test(trimmed)) return null;

  const expanded = trimmed
    .replace(SPACED_DASH, '$1')
    .split(/[、,，/\s]+/)
    .map(expandDays);
  if (expanded.some((days) => days === null)) return null;
  return [...new Set(expanded.flatMap((days) => days ?? []))].map((i) => WEEK[i]);
}

function toClock(hour: string, minute: string): string | null {
  const h = Number(hour);
  const m = Number(minute);
  if (m > 59 || h > 24 || (h === 24 && m > 0)) return null;
  return `${String(h % 24).padStart(2, '0')}:${minute}`;
}

function parseTimeRange(text: string): TimeRange | null {
  const match = text.trim().match(TIME_RANGE);
  if (!match) return null;
  const opens = toClock(match[1], match[2]);
  const closes = toClock(match[3], match[4]);
  if (!opens || !closes || opens === closes) return null;
  // A closing time earlier than the opening time means "after midnight",
  // which is how schema.org and Google read it too.
  return { opens, closes };
}

export function parseTimeRanges(text: string): TimeRange[] | null {
  const ranges = text.split(/[、,，/]/).map(parseTimeRange);
  return ranges.some((range) => range === null)
    ? null
    : ranges.flatMap((range) => (range ? [range] : []));
}

function blockToSpecs(block: HoursBlock): OpeningHoursSpec[] | null {
  const dayOfWeek = parseDays(block.days);
  const ranges = parseTimeRanges(block.time);
  if (!dayOfWeek || !ranges) return null;
  return ranges.map((range) => ({
    '@type': 'OpeningHoursSpecification',
    dayOfWeek,
    ...range,
  }));
}

export function isReadableBlock(block: HoursBlock): boolean {
  return blockToSpecs(block) !== null;
}

/**
 * All sessions, or null if any one of them is unreadable. A partial list
 * would tell search engines the restaurant is closed at the missing times.
 */
export function buildOpeningHours(hours: Hours): OpeningHoursSpec[] | null {
  const specs = [hours.mainCourse, hours.tasting, hours.wineBar].map(blockToSpecs);
  return specs.some((spec) => spec === null) ? null : specs.flatMap((spec) => spec ?? []);
}
