import { TOWNS } from '../lib/towns';

// Town dropdown selector. `path` is the page to stay on (e.g. '/services');
// switching towns reloads that page with ?town=<slug>.
export function TownSelect({ current, path }: { current: string; path: string }) {
  return (
    <select aria-label="Choose a town" value={current}
      onChange={(e) => { window.location.href = `${path}?town=${e.target.value}`; }}
      style={{
        background: 'white', color: '#1B2A4A', border: '1.5px solid #B9C7D8',
        padding: '11px 14px', borderRadius: 12, minHeight: 44, boxSizing: 'border-box', fontWeight: 800, fontSize: 15, cursor: 'pointer',
      }}>
      {TOWNS.filter((t) => !t.comingSoon).map((t) => (
        <option key={t.slug} value={t.slug}>{t.name}, {t.state}{t.showcase ? ' — showcase preview' : ''}</option>
      ))}
      {TOWNS.filter((t) => t.comingSoon).map((t) => (
        <option key={t.slug} value={t.slug} disabled>{t.name}, {t.state} — coming soon</option>
      ))}
    </select>
  );
}
