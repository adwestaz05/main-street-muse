import Link from 'next/link';
import { LogoMark } from '../components/Logo';

const NAVY = '#1B2A4A', DEEP = '#101A2E', COPPER = '#C0682F', BRASS = '#C9973F', BG = '#F2F5F8', SLATE = '#3D4A5C';
const serif = "Georgia, 'Times New Roman', serif";

// Sample-data preview of the owner dashboard (Warranty Nav-style).
const STATS = [
  { label: 'Page views (30 days)', value: '1,284', sub: '▲ 18% vs prior month' },
  { label: 'Coupons issued', value: '96', sub: '31 still outstanding' },
  { label: 'Coupons redeemed', value: '65', sub: '68% redemption rate' },
  { label: 'Planner inclusions', value: '212', sub: 'in visitor day plans' },
  { label: 'Reviews', value: '4.8 ★', sub: '126 reviews' },
  { label: 'Directions taps', value: '143', sub: 'people heading your way' },
];
const ROWS = [
  ['MSM-8K2P4Q', 'Free cinnamon roll with any entrée', 'Issued', 'Dec 28', 'Expires Jan 4'],
  ['MSM-3T7W9A', 'Free cinnamon roll with any entrée', 'Redeemed', 'Dec 27', 'Dec 27, 11:42 AM'],
  ['MSM-5R1M8D', 'Free cinnamon roll with any entrée', 'Redeemed', 'Dec 26', 'Dec 26, 9:15 AM'],
  ['MSM-9B4N2E', 'Free cinnamon roll with any entrée', 'Outstanding', 'Dec 25', 'Expires Jan 1'],
  ['MSM-6H8S3F', 'Free cinnamon roll with any entrée', 'Expired', 'Dec 18', 'Dec 25'],
];

export default function DashboardExample() {
  function exportCsv() {
    const csv = ['Code,Offer,Status,Issued,Redeemed/Expires', ...ROWS.map((r) => r.join(','))].join('\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
    a.download = 'main-street-muse-coupons.csv';
    a.click();
  }
  return (
    <div style={{ background: BG, minHeight: '100vh', fontFamily: 'system-ui,-apple-system,sans-serif', color: '#2E3440' }}>
      <header style={{ background: `linear-gradient(135deg,${DEEP},${NAVY})`, color: 'white', padding: '26px 20px', borderBottom: `3px solid ${BRASS}` }}>
        <div style={{ maxWidth: 980, margin: '0 auto', display: 'flex', alignItems: 'center', gap: 14, flexWrap: 'wrap' }}>
          <LogoMark size={52} />
          <div>
            <p style={{ margin: 0, letterSpacing: 2.5, fontSize: 11, fontWeight: 800, color: '#FFD9A8' }}>OWNER DASHBOARD · SAMPLE DATA</p>
            <h1 style={{ fontFamily: serif, fontSize: 30, margin: '2px 0 0' }}>The Copper Kettle Café</h1>
            <p style={{ margin: '2px 0 0', color: '#D7E1EE', fontSize: 14 }}>★ Premium Page · Galena, IL · Your foot traffic, counted.</p>
          </div>
        </div>
      </header>
      <main style={{ maxWidth: 980, margin: '0 auto', padding: '26px 20px 44px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(150px,1fr))', gap: 12 }}>
          {STATS.map((s) => (
            <section key={s.label} style={{ background: 'white', border: '1px solid #D5DEE8', borderRadius: 16, padding: 16, display: 'flex', flexDirection: 'column' }}>
              <p style={{ margin: 0, fontSize: 12, fontWeight: 800, letterSpacing: 0.6, color: SLATE, textTransform: 'uppercase' }}>{s.label}</p>
              <p style={{ fontFamily: serif, fontSize: 32, color: NAVY, margin: '6px 0 2px' }}>{s.value}</p>
              <p style={{ margin: 'auto 0 0', fontSize: 13, color: COPPER, fontWeight: 700 }}>{s.sub}</p>
            </section>
          ))}
        </div>

        <section style={{ background: 'white', border: '1px solid #D5DEE8', borderRadius: 18, padding: 20, marginTop: 16 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
            <h2 style={{ fontFamily: serif, color: NAVY, fontSize: 22, margin: 0 }}>🎟️ Coupon activity</h2>
            <button type="button" onClick={exportCsv} style={{ background: NAVY, color: 'white', border: 'none', padding: '11px 18px', borderRadius: 24, fontWeight: 800, cursor: 'pointer' }}>
              ⬇ Export CSV (opens in Sheets/Excel)
            </button>
          </div>
          <div style={{ overflowX: 'auto', marginTop: 14 }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 14, minWidth: 560 }}>
              <thead><tr>{['Code', 'Offer', 'Status', 'Issued', 'Redeemed / Expires'].map((h) => (
                <th key={h} style={{ textAlign: 'left', padding: '10px 8px', borderBottom: `2px solid ${BRASS}`, color: NAVY }}>{h}</th>))}</tr></thead>
              <tbody>{ROWS.map((r) => (
                <tr key={r[0]}>
                  <td style={{ padding: '10px 8px', borderBottom: '1px solid #E4EBF2', fontWeight: 800, letterSpacing: 1 }}>{r[0]}</td>
                  <td style={{ padding: '10px 8px', borderBottom: '1px solid #E4EBF2' }}>{r[1]}</td>
                  <td style={{ padding: '10px 8px', borderBottom: '1px solid #E4EBF2' }}>
                    <span style={{ background: r[2] === 'Redeemed' ? '#E3F2E6' : r[2] === 'Expired' ? '#F3E2E2' : '#FFF3D6', color: '#2E3440', padding: '3px 10px', borderRadius: 12, fontWeight: 700, fontSize: 12 }}>{r[2]}</span>
                  </td>
                  <td style={{ padding: '10px 8px', borderBottom: '1px solid #E4EBF2' }}>{r[3]}</td>
                  <td style={{ padding: '10px 8px', borderBottom: '1px solid #E4EBF2' }}>{r[4]}</td>
                </tr>))}</tbody>
            </table>
          </div>
          <p style={{ color: SLATE, fontSize: 14, lineHeight: 1.6, margin: '14px 0 0' }}>
            Owners sign in with a private link/code — no password to forget. Stats update as visitors view, plan, and redeem.
            Export anytime for your books or your chamber report.
          </p>
        </section>
        <p style={{ textAlign: 'center', marginTop: 22 }}>
          <Link href="/pricing" style={{ color: COPPER, fontWeight: 800 }}>Get this dashboard with Premium →</Link>
        </p>
      </main>
    </div>
  );
}
