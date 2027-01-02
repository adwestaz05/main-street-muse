import { useState } from 'react';
import Link from 'next/link';
import { LogoMark } from '../components/Logo';
import Seo from '../components/Seo';

const NAVY = '#1B2A4A', DEEP = '#101A2E', COPPER = '#9A4E20', BRASS = '#C9973F', BG = '#F2F5F8', SLATE = '#3D4A5C';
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

const DAYS = [
  { day: 'Mon Dec 22', views: 142, issued: 11, redeemed: 7, plans: 24 },
  { day: 'Tue Dec 23', views: 168, issued: 13, redeemed: 9, plans: 29 },
  { day: 'Wed Dec 24', views: 121, issued: 8, redeemed: 6, plans: 18 },
  { day: 'Thu Dec 25', views: 64, issued: 3, redeemed: 2, plans: 9 },
  { day: 'Fri Dec 26', views: 214, issued: 19, redeemed: 14, plans: 38 },
  { day: 'Sat Dec 27', views: 286, issued: 24, redeemed: 17, plans: 52 },
  { day: 'Sun Dec 28', views: 289, issued: 18, redeemed: 10, plans: 42 },
];

export default function DashboardExample() {
  const [selDay, setSelDay] = useState<string | null>(null);
  const [showSheet, setShowSheet] = useState(false);
  const maxViews = Math.max(...DAYS.map((d) => d.views));
  function exportCsv() {
    const csv = ['Code,Offer,Status,Issued,Redeemed/Expires', ...ROWS.map((r) => r.join(','))].join('\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
    a.download = 'main-and-muse-coupons.csv';
    a.click();
  }
  return (
    <div style={{ background: BG, minHeight: '100vh', fontFamily: 'system-ui,-apple-system,sans-serif', color: '#2E3440' }}>
      {/* Sample-data preview — never indexed as a real shop dashboard. */}
      <Seo title="Sample owner dashboard — Main & Muse" description="Sample Main & Muse owner dashboard with illustrative numbers." path="/dashboard-example/" noindex />
      <header style={{ background: `linear-gradient(135deg,${DEEP},${NAVY})`, color: 'white', padding: '26px 20px', borderBottom: `3px solid ${BRASS}` }}>
        <div style={{ maxWidth: 980, margin: '0 auto', display: 'flex', alignItems: 'center', gap: 14, flexWrap: 'wrap' }}>
          <LogoMark size={52} />
          <div>
            <p style={{ margin: 0, letterSpacing: 2.5, fontSize: 11, fontWeight: 800, color: '#FFD9A8' }}>OWNER DASHBOARD · SAMPLE DATA · COMING SOON</p>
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
          <h2 style={{ fontFamily: serif, color: NAVY, fontSize: 22, margin: '0 0 4px' }}>By day — tap a day for detail</h2>
          <p style={{ color: SLATE, fontSize: 14, margin: '0 0 14px' }}>Last 7 days. Weekends are your money days: Saturday views run 2× a weekday.</p>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7,1fr)', gap: 8, alignItems: 'end' }}>
            {DAYS.map((d) => (
              <button key={d.day} type="button" onClick={() => setSelDay(selDay === d.day ? null : d.day)}
                style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 0, fontFamily: 'inherit' }}>
                <div style={{ height: 110, display: 'flex', alignItems: 'flex-end', justifyContent: 'center' }}>
                  <div style={{ width: '72%', height: `${Math.max(12, (d.views / maxViews) * 100)}%`, background: selDay === d.day ? COPPER : NAVY, borderRadius: '6px 6px 0 0' }} />
                </div>
                <div style={{ fontSize: 11, fontWeight: 800, color: selDay === d.day ? COPPER : SLATE, marginTop: 6 }}>{d.day.split(' ')[0]}</div>
                <div style={{ fontSize: 11, color: SLATE }}>{d.day.split(' ').slice(1).join(' ')}</div>
                <div style={{ fontSize: 11, color: SLATE }}>{d.views}</div>
              </button>
            ))}
          </div>
          {selDay && (() => { const d = DAYS.find((x) => x.day === selDay)!; return (
            <div style={{ background: BG, borderRadius: 14, padding: 16, marginTop: 16, display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(120px,1fr))', gap: 12, textAlign: 'center' }}>
              {[['Page views', d.views], ['Coupons issued', d.issued], ['Redeemed', d.redeemed], ['In day plans', d.plans]].map(([l, v]) => (
                <div key={l as string}><div style={{ fontFamily: serif, fontSize: 26, color: NAVY }}>{v}</div><div style={{ fontSize: 12, color: SLATE, fontWeight: 700 }}>{l}</div></div>
              ))}
              <div style={{ gridColumn: '1 / -1', fontSize: 13, color: SLATE }}>{d.day} · redemption rate {d.issued ? Math.round((d.redeemed / d.issued) * 100) : 0}%</div>
            </div> ); })()}
        </section>

        <section style={{ background: 'white', border: '1px solid #D5DEE8', borderRadius: 18, padding: 20, marginTop: 16 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
            <h2 style={{ fontFamily: serif, color: NAVY, fontSize: 22, margin: 0 }}>Coupon activity</h2>
            <span style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <button type="button" onClick={() => setShowSheet(true)} style={{ background: 'white', color: NAVY, border: `1.5px solid ${NAVY}`, padding: '10px 16px', borderRadius: 12, fontWeight: 800, cursor: 'pointer' }}>
              View spreadsheet
            </button>
            <button type="button" onClick={exportCsv} style={{ background: NAVY, color: 'white', border: 'none', padding: '11px 18px', borderRadius: 12, fontWeight: 800, cursor: 'pointer' }}>
              Export CSV
            </button>
            </span>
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
            Sample only: the live owner dashboard, private sign-in, stats and CSV export are coming soon. Until then, Premium owners get counts in a monthly report we prepare.
          </p>
        </section>
        {showSheet && (
          <div role="dialog" aria-label="View-only spreadsheet" style={{ position: 'fixed', inset: 0, background: 'rgba(16,26,46,0.6)', zIndex: 50, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16 }} onClick={() => setShowSheet(false)}>
            <div style={{ background: 'white', borderRadius: 18, maxWidth: 760, width: '100%', maxHeight: '86vh', overflow: 'auto', padding: 20 }} onClick={(e) => e.stopPropagation()}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h3 style={{ fontFamily: serif, color: NAVY, margin: 0 }}>Your data — view only</h3>
                <button type="button" onClick={() => setShowSheet(false)} aria-label="Close" style={{ background: BG, border: 'none', width: 36, height: 36, borderRadius: '50%', fontSize: 17, cursor: 'pointer' }}>✕</button>
              </div>
              <p style={{ color: SLATE, fontSize: 13 }}>Read-only so nothing can be changed by accident. Export CSV to work with it in Sheets or Excel.</p>
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13, minWidth: 620, fontFamily: 'ui-monospace,monospace' }}>
                  <thead><tr>{['', 'A · Day', 'B · Views', 'C · Issued', 'D · Redeemed', 'E · In plans'].map((h) => (
                    <th key={h} style={{ background: BG, border: '1px solid #D5DEE8', padding: '7px 9px', textAlign: 'left', color: SLATE }}>{h}</th>))}</tr></thead>
                  <tbody>{DAYS.map((d, i) => (
                    <tr key={d.day}>
                      <td style={{ background: BG, border: '1px solid #D5DEE8', padding: '7px 9px', color: SLATE, textAlign: 'center' }}>{i + 1}</td>
                      {[d.day, d.views, d.issued, d.redeemed, d.plans].map((v, j) => (
                        <td key={j} style={{ border: '1px solid #D5DEE8', padding: '7px 9px' }}>{v}</td>))}
                    </tr>))}</tbody>
                </table>
              </div>
            </div>
          </div>
        )}
        <p style={{ textAlign: 'center', marginTop: 22 }}>
          <Link href="/pricing" style={{ color: COPPER, fontWeight: 800 }}>Owner dashboard is coming soon — see Premium →</Link>
        </p>
      </main>
    </div>
  );
}
