import { useEffect, useState } from 'react';
import { openNow } from '../lib/hours';

// "Open now · closes 9 PM" / "Closed · opens tomorrow 11 AM" badge,
// computed in the town's timezone (Section D-20). Renders nothing until
// mounted (the prerendered HTML can't know the visitor's clock, and a
// wrong badge is worse than none) and nothing for unknown hours unless
// showUnknown is set. Refreshes each minute so it flips at closing time.
//
// Usage for sibling pages (business / deals / town list / map popup):
//   <OpenNow hours={biz.hours} timezone={town.timezone} />
export default function OpenNow({ hours, timezone, showUnknown = false }: {
  hours: string | null | undefined;
  timezone: string;
  showUnknown?: boolean;
}) {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    setNow(new Date());
    const t = setInterval(() => setNow(new Date()), 60_000);
    return () => clearInterval(t);
  }, []);
  if (!now) return null;
  const r = openNow(hours, timezone, now);
  if (r.status === 'unknown' && !showUnknown) return null;
  const open = r.status === 'open';
  return (
    <span
      style={{
        display: 'inline-flex', alignItems: 'center', gap: 6,
        background: open ? '#E6F2E8' : '#E4EBF2',
        color: open ? '#14532D' : '#3D4A5C',
        border: `1px solid ${open ? '#B9D8C0' : '#D5DEE8'}`,
        borderRadius: 8, padding: '3px 9px',
        fontSize: 12.5, fontWeight: 800, whiteSpace: 'nowrap',
      }}
    >
      <span aria-hidden="true" style={{
        width: 8, height: 8, borderRadius: '50%', flexShrink: 0,
        background: open ? '#1E7A3C' : '#8A9BB0',
      }} />
      {r.label}
    </span>
  );
}
