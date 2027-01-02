import { useState } from 'react';
import Link from 'next/link';
import Seo from '../components/Seo';

const shops = [
  { name: 'Café', desc: 'Visitors find coffee, food, and a place to sit down.', items: ['On the map, in the town list', 'Open hours visitors can trust', 'Tap to call or get directions'], icon: <><path d="M4 9h13v6a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5z" /><path d="M17 10h1.5a2.5 2.5 0 0 1 0 5H17M7 5c0-1 .8-1 .8-2M11 5c0-1 .8-1 .8-2" /></> },
  { name: 'Bakery', desc: 'Early hours are easy to check before a morning walk.', items: ['Early open time, shown plainly', 'Weekday hours kept current', 'Owner claims and corrects it'], icon: <><path d="M4 10a8 5.5 0 0 1 16 0c0 2-1.5 3-3 3v6H7v-6c-1.5 0-3-1-3-3z" /><path d="M8.5 9.5l2 2M13.5 9.5l2 2" /></> },
  { name: 'Bookshop', desc: 'A quiet stop belongs on the same map as lunch.', items: ['Found beside cafés and shops', 'Hours for slow browsing', 'Directions for walk or drive'], icon: <><path d="M12 6c-1.5-1.5-4-2-7-2v14c3 0 5.5.5 7 2 1.5-1.5 4-2 7-2V4c-3 0-5.5.5-7 2z" /><path d="M12 6v14" /></> },
  { name: 'Gallery', desc: 'Visitors can plan art around meals and open hours.', items: ['Planned into a visitor’s day', 'Open days shown up front', 'Free to list, free to claim'], icon: <><rect x="3" y="4" width="18" height="16" rx="1" /><circle cx="8.5" cy="9.5" r="1.6" /><path d="M21 16l-5-5-9 9" /></> },
  { name: 'Shop or service', desc: 'Storefronts and local services both belong in the guide.', items: ['Map or services listing', 'Hours, phone, and directions', 'Claim the page as the owner'], icon: <><path d="M4 10l1.2-5h13.6L20 10a3.2 3.2 0 0 1-6.4 0 3.2 3.2 0 0 1-6.4 0A3.2 3.2 0 0 1 4 10z" /><path d="M5.5 13.5V20h13v-6.5M9.5 20v-4h5v4" /></> },
  { name: 'Free means free', desc: 'Free listing — no card, no contract; free while your town is in the guide.', items: ['Churches and nonprofits listed free, always', 'Premium is optional, never required', 'Owner claim is checked by hand'], icon: <path d="M4 12.5l5 5L20 6.5" />, terms: true },
];

const weekday = [
  ['Pick the town and day', 'Hours can change by weekday, season, and holiday.'],
  ['Check “open now” in town time', 'Use the town’s time zone, not the time back home.'],
  ['Put meals around shop hours', 'Do not plan two meals back to back or a stop after closing.'],
  ['Choose one anchor stop', 'Start with the place you most want to see.'],
  ['Save or share the plan', 'Send the plan link to everyone coming with you.'],
  ['Keep a backup stop', 'A weekday closure should not end the day.'],
];
const access = [
  ['Look for the source and date', 'Trust a dated report more than a bare symbol.'],
  ['Check the entrance', 'Step-free means no steps at the door. Ask about thresholds too.'],
  ['Call ahead for the details', 'Ask about restrooms, seating, parking, and the easiest route in.'],
  ['Plan the route, not just the stop', 'Check distance, slopes, crossings, and places to rest.'],
  ['Know the service-animal rule', 'Service animals are welcome by law. “Pet-friendly” is a separate shop choice.'],
  ['Report what changed', 'If access is different when you arrive, tell us so the listing can be corrected.'],
];

export default function FreeListingGuide() {
  const [done, setDone] = useState<boolean[]>(Array(12).fill(false));
  const count = done.filter(Boolean).length;
  const toggle = (i: number) => setDone(d => d.map((v, j) => (j === i ? !v : v)));
  const card = (title: string, sub: string, rows: string[][], offset: number) => (
    <div className="check-card">
      <h3>{title}</h3><p>{sub}</p>
      {rows.map(([t, s], i) => (
        <label className="check" key={t}>
          <input type="checkbox" checked={done[offset + i]} onChange={() => toggle(offset + i)} />
          <span><strong>{t}</strong><span>{s}</span></span>
        </label>
      ))}
    </div>
  );
  return (
    <div className="flg">
      <Seo title="Free shop listing + weekday accessible checklist — Main & Muse" description="Five kinds of shops, the same free Main & Muse listing: $0, no card, no contract. Plus a 12-item weekday checklist for open hours and easier access, with honest source-and-date guidance." path="/free-listing-guide/" />
      <main>
        <div className="hero">
          <p className="eyebrow">For shops and visitors</p>
          <h1>Shops list free. Visitors plan an easier weekday.</h1>
          <p className="lede">A shop owner can put their shop on the town map for $0. A visitor can use the checklist below to pick open shops and check access before they go. No app download. No account.</p>
          <p className="slogan">Hidden gems on main streets around the world.</p>
          <div className="fork">
            <a href="#free-proof"><strong>I own a shop</strong><span>See exactly what the free listing includes.</span></a>
            <a href="#checklist"><strong>I’m visiting on a weekday</strong><span>Use the open-hours and access checklist.</span></a>
          </div>
        </div>

        <section id="free-proof" aria-labelledby="free-proof-title">
          <div className="section-head">
            <p className="eyebrow">The free offer, shown plainly</p>
            <h2 id="free-proof-title">Five kinds of shops. The same free start.</h2>
            <p>These five are sample shop types, not real businesses and not testimonials. They show what any shop in a guide town can claim or add for free.</p>
          </div>
          <div className="proof" aria-label="Free listing terms">
            <div><strong>$0</strong><span>Free listing</span></div>
            <div><strong>No card</strong><span>Nothing to charge</span></div>
            <div><strong>No contract</strong><span>Nothing to cancel</span></div>
            <div><strong>Always free</strong><span>Churches &amp; nonprofits</span></div>
          </div>
          <div className="shops">
            {shops.map(s => (
              <article className="shop" key={s.name}>
                <div className="icon" aria-hidden="true"><svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">{s.icon}</svg></div>
                <span className="sample">{s.terms ? 'THE PLAIN TERMS' : 'SAMPLE SHOP TYPE'}</span>
                <h3>{s.name}</h3><p>{s.desc}</p>
                <ul>{s.items.map(i => <li key={i}>{i}</li>)}</ul>
                <p className="free">{s.terms ? 'Start free. Decide later.' : 'Free listing — $0'}</p>
              </article>
            ))}
          </div>
          <div className="note"><p><strong>What this proves:</strong> the free start is real and specific — a visitor can find the shop, see when it is open, call, and get directions. It does not promise sales, rankings, or foot traffic. Paid pages add more; they are not needed to be listed.</p></div>
          <div className="cta-row">
            <Link className="btn btn-primary" href="/add/">List a business free</Link>
            <Link className="btn btn-secondary" href="/claim/">Claim a listed shop</Link>
            <Link className="btn btn-secondary" href="/pricing/">Compare free and Premium</Link>
          </div>
        </section>

        <section id="checklist" aria-labelledby="checklist-title">
          <div className="section-head">
            <p className="eyebrow">Weekday guide</p>
            <h2 id="checklist-title">Before you go: open hours and easier access</h2>
            <p>Weekdays can be quieter, but some shops close early or take a weekday off. Check the day first, then check access. Tick each box as you go.</p>
          </div>
          <div className="check-grid">
            {card('1. Make the weekday plan', 'Six quick checks before leaving.', weekday, 0)}
            {card('2. Check access honestly', 'Reported facts help you decide. They are not a guarantee.', access, 6)}
          </div>
          <div className="progress-wrap" aria-live="polite">
            <div className="progress-top"><span>Your checklist</span><span>{count} of 12 done</span></div>
            <div className="bar" role="progressbar" aria-label="Checklist progress" aria-valuemin={0} aria-valuemax={12} aria-valuenow={count}>
              <div className="bar-fill" style={{ width: `${(count / 12) * 100}%` }} />
            </div>
          </div>
          <div className="honesty">
            <h3>How to read access notes</h3>
            <ul>
              <li>We show the feature, who reported it, and when it was checked when we have that information.</li>
              <li>Unknown means unknown. We leave it blank instead of guessing.</li>
              <li>Call ahead when access matters to your visit. A shop can change its entrance, seating, or hours.</li>
              <li>We never promise that a place will work for every person or every mobility device.</li>
            </ul>
          </div>
          <div className="cta-row">
            <Link className="btn btn-primary" href="/plan/">Plan my day</Link>
            <Link className="btn btn-secondary" href="/accessible-hotels/">Accessible hotels</Link>
            <button className="btn btn-secondary" type="button" onClick={() => window.print()}>Print checklist</button>
          </div>
        </section>
      </main>
      <style jsx>{`
        .flg{background:#F2F5F8;color:#2E3440;font-size:17px;line-height:1.55}
        .flg main{max-width:1120px;margin:0 auto;padding:0 20px 56px}
        .flg h1,.flg h2,.flg h3{font-family:Georgia,"Times New Roman",serif;color:#1B2A4A;line-height:1.15;margin:0;text-wrap:balance}
        .flg a:focus-visible,.flg button:focus-visible,.flg input:focus-visible{outline:3px solid #C9973F;outline-offset:2px}
        .hero{padding:44px 0 30px;text-align:center}
        .eyebrow{color:#7A5A14;font-weight:800;letter-spacing:.12em;text-transform:uppercase;font-size:13px;margin:0 0 12px}
        .flg h1{font-size:clamp(32px,6vw,52px);max-width:820px;margin:0 auto}
        .lede{max-width:720px;margin:18px auto 0;font-size:19px;color:#46586E}
        .slogan{font-family:Georgia,serif;font-style:italic;color:#9A4E20;font-size:19px;margin:16px auto 0;max-width:560px;text-wrap:balance}
        .fork{display:grid;grid-template-columns:1fr 1fr;gap:14px;max-width:760px;margin:30px auto 0}
        .fork a{display:flex;flex-direction:column;gap:4px;text-align:left;background:#fff;border:1.5px solid #1B2A4A;border-radius:8px;padding:18px;text-decoration:none;min-height:44px}
        .fork strong{color:#1B2A4A;font-size:19px}.fork span{color:#46586E;font-size:15px}
        .flg section{margin-top:44px;scroll-margin-top:90px}
        .section-head{max-width:760px}.flg h2{font-size:clamp(27px,4.5vw,38px)}
        .section-head p{color:#46586E;margin:12px 0 0}
        .proof{display:grid;grid-template-columns:repeat(4,1fr);gap:12px;margin-top:24px}
        .proof div{background:#1B2A4A;color:#fff;border-radius:8px;border-top:4px solid #C9973F;padding:18px 16px;text-align:center}
        .proof strong{display:block;font-family:Georgia,serif;font-size:30px;color:#FFD9A8}.proof span{font-size:15px}
        .shops{display:grid;grid-template-columns:repeat(3,1fr);gap:14px;margin-top:22px}
        .shop{background:#fff;border:1px solid #C9D4E2;border-radius:8px;padding:20px;display:flex;flex-direction:column;height:100%}
        .shop .icon{width:52px;height:52px;border:1.5px solid #1B2A4A;border-radius:8px;display:grid;place-items:center;color:#9A4E20;background:#FFF9EF}
        .sample{align-self:flex-start;margin-top:14px;background:#FFF9EF;border:1px solid #7A5A14;color:#7A5A14;font-size:12px;font-weight:800;letter-spacing:.08em;padding:4px 8px;border-radius:4px}
        .shop h3{font-size:23px;margin-top:10px}.shop p{color:#46586E;margin:8px 0 0;font-size:16px}
        .shop ul{margin:14px 0 0;padding-left:20px;font-size:15.5px}.shop li{margin:5px 0}
        .shop .free{margin-top:auto;padding-top:16px;color:#9A4E20;font-weight:800}
        .note{background:#FFF9EF;border-left:5px solid #C9973F;padding:18px 20px;margin-top:22px;border-radius:0 8px 8px 0}.note p{margin:0}
        .cta-row{display:flex;gap:12px;flex-wrap:wrap;margin-top:24px}
        .btn{display:inline-flex;align-items:center;justify-content:center;min-height:52px;padding:13px 22px;border-radius:8px;font-weight:800;text-decoration:none;font-size:16px;border:1.5px solid #1B2A4A;cursor:pointer;font-family:inherit}
        .btn-primary{background:#9A4E20;border-color:#9A4E20;color:#fff}.btn-secondary{background:#fff;color:#1B2A4A}
        .check-grid{display:grid;grid-template-columns:1fr 1fr;gap:14px;margin-top:24px}
        .check-card{background:#fff;border:1px solid #C9D4E2;border-radius:8px;padding:22px}
        .check-card h3{font-size:24px}.check-card>p{color:#46586E;margin:8px 0 16px;font-size:16px}
        .check{display:flex;gap:12px;align-items:flex-start;padding:13px 0;border-top:1px solid #C9D4E2;cursor:pointer;min-height:44px}
        .check input{width:24px;height:24px;margin:2px 0 0;flex:0 0 auto;accent-color:#1B2A4A}
        .check strong{display:block;color:#1B2A4A}.check span span{color:#46586E;font-size:15.5px}
        .progress-wrap{background:#fff;border:1px solid #C9D4E2;border-radius:8px;padding:20px 22px;margin-top:14px}
        .progress-top{display:flex;justify-content:space-between;gap:16px;flex-wrap:wrap;font-weight:800;color:#1B2A4A}
        .bar{height:16px;background:#DCE5EF;border-radius:4px;margin-top:12px;overflow:hidden}
        .bar-fill{height:100%;background:#9A4E20;transition:width .25s ease}
        .honesty{background:#1B2A4A;color:#fff;border-radius:8px;padding:24px;margin-top:22px}
        .honesty h3{color:#FFD9A8;font-size:24px}.honesty ul{margin:14px 0 0;padding-left:20px}.honesty li{margin:7px 0}
        @media (max-width:760px){.proof{grid-template-columns:1fr 1fr}.proof div{padding:16px 10px}.proof strong{font-size:25px}.shops,.check-grid{grid-template-columns:1fr}}
        @media (max-width:520px){.fork{grid-template-columns:1fr}.cta-row{flex-direction:column}.cta-row .btn{width:100%}.flg main{padding-left:16px;padding-right:16px}.hero{padding-top:34px}}
        @media print{.cta-row,.hero,#free-proof{display:none}.flg{background:#fff;font-size:14px}.flg main{padding-bottom:0}.flg section{margin-top:10px}.check-card,.progress-wrap,.honesty{break-inside:avoid}}
      `}</style>
    </div>
  );
}
