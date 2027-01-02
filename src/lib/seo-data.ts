// Build-time (getStaticPaths/getStaticProps) data for prerendered SEO
// pages, plus the conservative opening-hours parser for JSON-LD.
//
// Static export (next.config output:'export') has no fallback:'blocking',
// so business pages prerender every slug that exists at build time; the
// '[slug]' shell page + functions/business/[slug].js cover slugs created
// after the build until the next deploy.
//
// All reads are anon Supabase REST with the public column lists from
// supabase.ts — never owner_email / edit_token_hash.
import { supabase, BUSINESS_COLUMNS, BUSINESS_COLUMNS_EXT } from './supabase';
import { isPublished, licensedPhoto } from './trust';

async function fetchAll(table: string, columns: string, tweak?: (q: any) => any): Promise<any[]> {
  const rows: any[] = [];
  const page = 1000;
  for (let from = 0; ; from += page) {
    let q: any = supabase.from(table).select(columns).range(from, from + page - 1);
    if (tweak) q = tweak(q);
    const { data, error } = await q;
    if (error) throw error;
    rows.push(...(data || []));
    if (!data || data.length < page) return rows;
  }
}

let businessesCache: Promise<any[]> | null = null;
// Every published business, public columns only. EXT first (address etc.),
// base list if that migration has not landed. Empty on any failure so a
// Supabase outage degrades to the client-rendered shell, never a dead build.
export function fetchPublishedBusinesses(): Promise<any[]> {
  if (!businessesCache) {
    businessesCache = (async () => {
      try {
        const rows = await fetchAll('businesses', BUSINESS_COLUMNS_EXT);
        return rows.filter((b) => isPublished(b) && b.slug);
      } catch {
        try {
          const rows = await fetchAll('businesses', BUSINESS_COLUMNS);
          return rows.filter((b) => isPublished(b) && b.slug);
        } catch (e) {
          console.warn('prerender: business fetch failed, shell only', e);
          return [];
        }
      }
    })();
  }
  return businessesCache;
}

// Photos + reviews for every business, fetched once per build and
// grouped in memory (per-business queries made the build crawl).
let extrasCache: Promise<Map<string, { photos: string[]; reviews: any[] }>> | null = null;
function fetchAllExtras() {
  if (!extrasCache) {
    extrasCache = (async () => {
      const byId = new Map<string, { photos: string[]; reviews: any[] }>();
      const slot = (id: string) => {
        if (!byId.has(id)) byId.set(id, { photos: [], reviews: [] });
        return byId.get(id)!;
      };
      try {
        let rows: any[];
        try {
          rows = await fetchAll('business_photos', 'business_id,url,is_primary,photo_source,photo_credit,photo_license');
        } catch {
          rows = await fetchAll('business_photos', 'business_id,url,is_primary');
        }
        rows
          .map((r: any) => ({ ...r, licensed: licensedPhoto(r) }))
          .filter((r: any) => r.licensed)
          .sort((a: any, b: any) => Number(b.is_primary) - Number(a.is_primary))
          .forEach((r: any) => {
            const photos = slot(r.business_id).photos;
            if (photos.length < 6) photos.push(r.licensed);
          });
      } catch { /* photos are progressive */ }
      try {
        const revs = await fetchAll('business_reviews', 'business_id,name,stars,text,created_at',
          (q) => q.eq('approved', true).order('created_at', { ascending: false }));
        revs.forEach((r: any) => {
          const reviews = slot(r.business_id).reviews;
          if (reviews.length < 20) reviews.push(r);
        });
      } catch { /* reviews are progressive */ }
      return byId;
    })();
  }
  return extrasCache;
}

export async function fetchBusinessExtras(businessId: string) {
  const byId = await fetchAllExtras();
  return byId.get(businessId) || { photos: [], reviews: [] };
}

export async function fetchTownEvents(townSlug: string): Promise<any[]> {
  try {
    const { data, error } = await supabase
      .from('town_events')
      .select('id,town,title,event_date,event_time,location,description,link')
      .eq('town', townSlug)
      .eq('approved', true)
      .gte('event_date', new Date().toISOString().slice(0, 10))
      .order('event_date')
      .limit(30);
    if (error) throw error;
    return data || [];
  } catch (e) {
    console.warn('prerender: events fetch failed for', townSlug, e);
    return [];
  }
}

// --- Opening hours -------------------------------------------------------
// Parse free-text hours into schema.org OpeningHoursSpecification ONLY
// when the whole string matches a strict grammar. Anything seasonal,
// qualified ("kitchen closes…", "call ahead", "sold out"), open-ended
// ("from 11am", "until late") or ambiguous returns null and the caller
// omits openingHours entirely — never invent hours.
const DAY_ORDER = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const DAY_SCHEMA: Record<string, string> = {
  Mon: 'Monday', Tue: 'Tuesday', Wed: 'Wednesday', Thu: 'Thursday',
  Fri: 'Friday', Sat: 'Saturday', Sun: 'Sunday',
};
const FORBIDDEN =
  /\(|\)|check|call|sold out|season|winter|summer|evening|daylight|from |until|late|appointment|check-?in|check-?out|24|music|break|reopen|weather|holiday|by appt|varies|vary/i;

function parseDays(spec: string): string[] | null {
  const s = spec.trim();
  if (/^daily$/i.test(s)) return [...DAY_ORDER];
  const days: string[] = [];
  // "Mon-Thu & Sun", "Mon/Wed-Sat", "Mon, Tue" (commas already split by caller)
  for (const part of s.split(/\s*(?:&|\/)\s*/)) {
    const range = part.match(/^(Mon|Tue|Wed|Thu|Fri|Sat|Sun)\s*-\s*(Mon|Tue|Wed|Thu|Fri|Sat|Sun)$/);
    const single = part.match(/^(Mon|Tue|Wed|Thu|Fri|Sat|Sun)$/);
    if (range) {
      let i = DAY_ORDER.indexOf(range[1]);
      const end = DAY_ORDER.indexOf(range[2]);
      for (let n = 0; n < 7; n++) {
        days.push(DAY_ORDER[i]);
        if (i === end) break;
        i = (i + 1) % 7;
      }
    } else if (single) {
      days.push(single[1]);
    } else {
      return null;
    }
  }
  return days.length ? Array.from(new Set(days)) : null;
}

function to24h(hour: string, minute: string | undefined, meridiem: string): string | null {
  let h = Number(hour);
  const m = minute ? Number(minute) : 0;
  if (h < 1 || h > 12 || m > 59) return null;
  if (meridiem === 'pm' && h !== 12) h += 12;
  if (meridiem === 'am' && h === 12) h = 0;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

// One "9am-5pm" / "4-9pm" / "9:30am-12am" range. A missing start
// meridiem inherits the end's ("4-9pm" = 16:00-21:00); if that would
// invert the range, the start flips ("11-2pm" = 11:00-14:00).
function parseRange(spec: string): { opens: string; closes: string } | null {
  const m = spec.trim().match(
    /^(\d{1,2})(?::(\d{2}))?\s*(am|pm)?\s*-\s*(\d{1,2})(?::(\d{2}))?\s*(am|pm)$/i,
  );
  if (!m) return null;
  const endMer = m[6].toLowerCase();
  const closes = to24h(m[4], m[5], endMer);
  if (!closes) return null;
  let opens = to24h(m[1], m[2], (m[3] || endMer).toLowerCase());
  if (!opens) return null;
  if (!m[3] && closes !== '00:00' && opens >= closes) {
    opens = to24h(m[1], m[2], endMer === 'pm' ? 'am' : 'pm');
    if (!opens || opens >= closes) return null;
  }
  if (closes !== '00:00' && opens >= closes) return null;
  return { opens, closes };
}

export function parseOpeningHours(
  hours?: string | null,
): { '@type': string; dayOfWeek: string[]; opens: string; closes: string }[] | null {
  if (!hours || typeof hours !== 'string') return null;
  const raw = hours.trim().replace(/\.$/, '');
  if (!raw || FORBIDDEN.test(raw)) return null;
  // A label prefix ("Dinner: …", "Tasting room: …") is not plain hours.
  if (/^[A-Za-z][A-Za-z ]*:/.test(raw)) return null;

  const specs: { days: string[]; opens: string; closes: string }[] = [];
  let pendingDays: string[] = [];

  for (const clause of raw.split(';')) {
    for (const partRaw of clause.split(',')) {
      const part = partRaw.trim();
      if (!part) return null;
      // "closed Wed" / "Wed closed"
      const closed = part.match(/^closed\s+(.+)$/i) || part.match(/^(.+?)\s+closed$/i);
      if (closed) {
        if (!parseDays(closed[1])) return null;
        pendingDays = [];
        continue;
      }
      // "<days> <range> [& <range>]" — ranges start with a digit.
      const withTimes = part.match(/^(.+?)\s+(\d.*)$/);
      if (withTimes) {
        const days = parseDays(withTimes[1]);
        if (!days) return null;
        const allDays = Array.from(new Set([...pendingDays, ...days]));
        pendingDays = [];
        for (const rangeSpec of withTimes[2].split(/\s*&\s*/)) {
          const range = parseRange(rangeSpec);
          if (!range) return null;
          specs.push({ days: allDays, ...range });
        }
        continue;
      }
      // Bare day list: "Mon-Tue" in "Mon-Tue, Thu-Sat 11am-8pm".
      const days = parseDays(part);
      if (!days) return null;
      pendingDays = Array.from(new Set([...pendingDays, ...days]));
    }
    if (pendingDays.length) return null; // days with no times in this clause
  }
  if (!specs.length) return null;

  // Merge identical open/close pairs across day groups.
  const merged = new Map<string, Set<string>>();
  for (const s of specs) {
    const key = `${s.opens}|${s.closes}`;
    if (!merged.has(key)) merged.set(key, new Set());
    s.days.forEach((d) => merged.get(key)!.add(d));
  }
  return Array.from(merged.entries()).map(([key, days]) => {
    const [opens, closes] = key.split('|');
    return {
      '@type': 'OpeningHoursSpecification',
      dayOfWeek: DAY_ORDER.filter((d) => days.has(d)).map((d) => DAY_SCHEMA[d]),
      opens,
      closes,
    };
  });
}
