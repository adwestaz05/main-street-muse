// Structured opening hours (Section D-20).
//
// Business hours live in the DB as free text written by owners/shops, e.g.
//   'Dinner: Mon-Thu & Sun 4-8:30pm; Fri 4-9pm; Sat 3-9:30pm'
//   'Mon-Tue, Thu-Sat 11am-8pm; Sun 11am-4pm; closed Wed'
//   'Tasting room: Sun 10am-5pm; Wed closed; Sat 10am-8pm (bar Sat 2-9pm)'
//   'Wed-Sun from 4pm; closed Mon-Tue'
// This module parses those strings into per-weekday intervals and answers
// "open now?" in the TOWN's timezone (never the visitor's). Anything it
// cannot parse confidently is 'unknown' — we never invent hours.
//
// Day indexes follow JS Date.getDay(): 0 = Sunday … 6 = Saturday.
// Times are minutes after local midnight; a close past midnight is > 1440
// (e.g. 2am close = 1560). A null close means "from 4pm" with no stated
// closing time.

export type DayInterval = { open: number; close: number | null };
export type ParsedHours = {
  // intervals[day] — possibly empty (closed that day)
  intervals: DayInterval[][];
  // true when at least one day-specific clause was understood, so an
  // unlisted weekday really means "not open that day"
  daySpecific: boolean;
};
export type OpenStatus = 'open' | 'closed' | 'unknown';
export type OpenNowResult = { status: OpenStatus; label: string };

const DAY_NAMES: Record<string, number> = {
  sun: 0, sunday: 0, mon: 1, monday: 1, tue: 2, tues: 2, tuesday: 2,
  wed: 3, weds: 3, wednesday: 3, thu: 4, thur: 4, thurs: 4, thursday: 4,
  fri: 5, friday: 5, sat: 6, saturday: 6,
};
const DAY_RE = '(?:sun(?:day)?|mon(?:day)?|tue(?:s|sday)?|wed(?:s|nesday)?|thu(?:r|rs|rsday)?|fri(?:day)?|sat(?:urday)?)';
const MONTH_RE = /\b(jan|feb|mar|apr|may|jun|jul|aug|sep|sept|oct|nov|dec)(uary|ruary|ch|il|e|y|ust|ember|ober)?\b/i;

function dayRange(a: number, b: number): number[] {
  const out: number[] = [];
  let d = a;
  for (let i = 0; i < 7; i++) { out.push(d); if (d === b) break; d = (d + 1) % 7; }
  return out;
}

// One clock token: "4", "4:30", "4.30", each optionally am/pm (a.m. ok).
type Clock = { h: number; m: number; mer: 'am' | 'pm' | null };
function parseClock(tok: string): Clock | null {
  const m = tok.trim().toLowerCase().match(/^(\d{1,2})(?:[:.](\d{2}))?\s*([ap])\.?m\.?$/)
    || tok.trim().toLowerCase().match(/^(\d{1,2})(?:[:.](\d{2}))?$/);
  if (!m) return null;
  const h = parseInt(m[1], 10), min = m[2] ? parseInt(m[2], 10) : 0;
  if (min > 59 || h > 24) return null;
  const mer = m[3] ? ((m[3] === 'a' ? 'am' : 'pm') as 'am' | 'pm') : null;
  if (mer && (h < 1 || h > 12)) return null;
  return { h, m: min, mer };
}
function toMin(c: Clock, mer: 'am' | 'pm' | null): number {
  let h = c.h;
  if (mer) { h = h % 12; if (mer === 'pm') h += 12; }
  return h * 60 + c.m;
}
// Resolve a start/end pair, inferring a missing meridiem:
//  '4-9pm' -> 4pm-9pm · '12-8pm' -> 12pm-8pm · '11-8pm' -> 11am-8pm
//  '9am-5' -> 9am-5pm · '09:00-17:00' -> 24h as written · '4pm-2am' -> overnight
function resolvePair(a: Clock, b: Clock): DayInterval | null {
  let open: number, close: number;
  if (a.mer && b.mer) { open = toMin(a, a.mer); close = toMin(b, b.mer); }
  else if (!a.mer && b.mer) {
    open = toMin(a, b.mer); close = toMin(b, b.mer);
    if (open >= close) open = toMin(a, b.mer === 'pm' ? 'am' : 'pm'); // 11-8pm = 11am
  } else if (a.mer && !b.mer) {
    open = toMin(a, a.mer); close = toMin(b, a.mer);
    if (close <= open) close = toMin(b, a.mer === 'am' ? 'pm' : 'am'); // 9am-5 = 5pm
  } else { open = toMin(a, null); close = toMin(b, null); } // 24h clock
  if (close <= open) close += 1440; // overnight, e.g. 4pm-2am
  if (open >= 1440 || close - open > 18 * 60) return null; // implausible: don't guess
  return { open, close };
}

const TIME = '\\d{1,2}(?:[:.]\\d{2})?\\s*(?:[ap]\\.?m\\.?)?';
// All "start-end" ranges (split shifts) plus a lone "from X" in a clause.
function clauseIntervals(clause: string): DayInterval[] {
  const out: DayInterval[] = [];
  const rangeRe = new RegExp(`(${TIME})\\s*-\\s*(${TIME})`, 'gi');
  let m: RegExpExecArray | null;
  while ((m = rangeRe.exec(clause))) {
    // A bare "4-9" with no meridiem and no minutes is a date/day range
    // (e.g. "Jan 3-14"), not hours — require a meridiem or HH:MM somewhere.
    if (!/[ap]\.?m/i.test(m[0]) && !/[:.]/.test(m[0])) continue;
    const a = parseClock(m[1]), b = parseClock(m[2]);
    if (a && b) { const iv = resolvePair(a, b); if (iv) out.push(iv); }
  }
  if (!out.length) {
    const from = clause.match(new RegExp(`\\bfrom\\s+(${TIME})`, 'i'));
    if (from) {
      const c = parseClock(from[1]);
      if (c && c.mer) out.push({ open: toMin(c, c.mer), close: null });
    }
  }
  return out;
}

// Weekdays named in a clause: ranges (Mon-Thu), lists (Mon, Wed & Fri),
// 'daily'/'every day'. Returns null when no weekday is named.
function clauseDays(clause: string): number[] | null {
  if (/\b(daily|every ?day|7 days)\b/i.test(clause)) return [0, 1, 2, 3, 4, 5, 6];
  const days = new Set<number>();
  const rangeRe = new RegExp(`\\b(${DAY_RE})\\s*-\\s*(${DAY_RE})\\b`, 'gi');
  let m: RegExpExecArray | null;
  const rest = clause.replace(rangeRe, (whole, a, b) => {
    dayRange(DAY_NAMES[a.toLowerCase()], DAY_NAMES[b.toLowerCase()]).forEach((d) => days.add(d));
    return ' ';
  });
  const singleRe = new RegExp(`\\b(${DAY_RE})\\b`, 'gi');
  while ((m = singleRe.exec(rest))) days.add(DAY_NAMES[m[1].toLowerCase()]);
  return days.size ? Array.from(days) : null;
}

// Seasonal / one-off notes ("Winter break: closed Jan 3-Mar 14, reopening
// Mar 15") must never be read as weekly hours. Drop such clauses whole;
// the regular weekly schedule in the other clauses still parses.
function isSeasonalNote(clause: string): boolean {
  if (/\b(winter|summer|seasonal|holiday)\b[^;]*\b(closed|break|hours resume)\b/i.test(clause)) return true;
  if (/\breopen/i.test(clause) && MONTH_RE.test(clause)) return true;
  if (/\bclosed\b/i.test(clause) && MONTH_RE.test(clause) && !new RegExp(`\\b${DAY_RE}\\b`, 'i').test(clause)) return true;
  return false;
}

export function parseHours(hours: string | null | undefined): ParsedHours | null {
  if (!hours || !String(hours).trim()) return null;
  let text = String(hours)
    .replace(/[–—]/g, '-')
    .replace(/\bto\b/gi, '-') // 'Mon to Fri', '9am to 5pm'
    .replace(/\(([^)]*)\)/g, '; $1') // '(bar Sat 2-9pm)' is a real split shift
    // 'Mon-Fri 9am-5pm, Sat 10am-2pm' is two day-groups, not one:
    // split where a weekday follows a finished time range.
    .replace(/(\d\s*(?:[ap]\.?m\.?)?)\s*,?\s+(?=(?:sun|mon|tue|wed|thu|fri|sat)\b)/gi, '$1; ');
  if (/\b(by appointment|hours vary|call for hours|see website)\b/i.test(text)
      && !/\d\s*[ap]\.?m/i.test(text)) return null;

  const intervals: DayInterval[][] = [[], [], [], [], [], [], []];
  const closed = new Set<number>();
  let daySpecific = false, found = false;

  for (let clause of text.split(/;|\.\s+(?=[A-Z])/)) { // keep 'a.m.'/'4.30' intact
    clause = clause.trim();
    if (!clause || isSeasonalNote(clause)) continue;
    clause = clause.replace(/^[a-z][a-z /&]*:\s*/i, ''); // 'Dinner:' / 'Tasting room:'
    const days = clauseDays(clause);
    const ivs = clauseIntervals(clause);
    if (/\bclosed\b/i.test(clause) && days && !ivs.length) {
      days.forEach((d) => closed.add(d));
      daySpecific = true; found = true;
      continue;
    }
    if (!ivs.length) continue;
    // No weekday named ("10am-5pm"): the listing states one schedule,
    // read as every day — same assumption the planner always made.
    const target = days || [0, 1, 2, 3, 4, 5, 6];
    if (days) daySpecific = true;
    target.forEach((d) => intervals[d].push(...ivs));
    found = true;
  }
  if (!found) return null;
  // An explicit "closed Wed" wins over any interval also naming Wednesday:
  // never send a visitor to a door the listing says is shut.
  closed.forEach((d) => { intervals[d] = []; });
  intervals.forEach((list) => list.sort((a, b) => a.open - b.open));
  return { intervals, daySpecific };
}

// Intervals for one weekday: null = hours unknown, [] = closed that day.
export function intervalsForDay(hours: string | null | undefined, day: number): DayInterval[] | null {
  const p = parseHours(hours);
  if (!p) return null;
  return p.intervals[((day % 7) + 7) % 7];
}

// Does a visit [startMin, endMin] fit inside one open interval that day?
// null = hours unknown (caller decides), false = shut / outside hours.
export function fitsHours(
  hours: string | null | undefined, day: number, startMin: number, endMin: number,
): boolean | null {
  const ivs = intervalsForDay(hours, day);
  if (ivs === null) return null;
  return ivs.some((iv) => startMin >= iv.open && (iv.close === null || endMin <= iv.close));
}

export function fmtMinutes(min: number): string {
  const h24 = Math.floor(min / 60) % 24, m = Math.round(min % 60);
  const ap = h24 >= 12 ? 'PM' : 'AM', h = h24 % 12 || 12;
  return m ? `${h}:${String(m).padStart(2, '0')} ${ap}` : `${h} ${ap}`;
}

const DAY_SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

// Weekday + minutes-after-midnight for `date` in an IANA timezone.
// Falls back to the runtime's local zone if the tz string is invalid.
export function tzNowParts(tz: string, date: Date = new Date()): { day: number; minutes: number } {
  try {
    const parts = new Intl.DateTimeFormat('en-US', {
      timeZone: tz, weekday: 'short', hour: 'numeric', minute: 'numeric', hourCycle: 'h23',
    }).formatToParts(date);
    const get = (t: string) => parts.find((p) => p.type === t)?.value || '';
    return {
      day: Math.max(0, DAY_SHORT.indexOf(get('weekday'))),
      minutes: (parseInt(get('hour'), 10) % 24) * 60 + parseInt(get('minute'), 10),
    };
  } catch {
    return { day: date.getDay(), minutes: date.getHours() * 60 + date.getMinutes() };
  }
}

export function openNow(
  hours: string | null | undefined, tz: string, date: Date = new Date(),
): OpenNowResult {
  const p = parseHours(hours);
  if (!p) return { status: 'unknown', label: 'Hours not listed' };
  const { day, minutes } = tzNowParts(tz, date);
  // Open right now? Include yesterday's overnight spill (close > 1440).
  for (const iv of p.intervals[day]) {
    if (minutes >= iv.open && (iv.close === null || minutes < iv.close)) {
      return { status: 'open', label: iv.close === null ? 'Open now' : `Open now · closes ${fmtMinutes(iv.close)}` };
    }
  }
  for (const iv of p.intervals[(day + 6) % 7]) {
    if (iv.close !== null && iv.close > 1440 && minutes < iv.close - 1440) {
      return { status: 'open', label: `Open now · closes ${fmtMinutes(iv.close)}` };
    }
  }
  // Closed: say when it next opens, if the schedule says so within a week.
  for (let ahead = 0; ahead < 7; ahead++) {
    const d = (day + ahead) % 7;
    for (const iv of p.intervals[d]) {
      if (ahead === 0 && iv.open <= minutes) continue;
      const when = ahead === 0 ? fmtMinutes(iv.open)
        : ahead === 1 ? `tomorrow ${fmtMinutes(iv.open)}`
        : `${DAY_SHORT[d]} ${fmtMinutes(iv.open)}`;
      return { status: 'closed', label: `Closed · opens ${when}` };
    }
  }
  return { status: 'closed', label: 'Closed' };
}
