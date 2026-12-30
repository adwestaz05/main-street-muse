import React from 'react';

// Sophisticated line icons (amenity style) — no cartoon emoji in UI chrome.
// ♿ remains only where accessibility itself is the meaning.
const PATHS: Record<string, React.ReactNode> = {
  map: <><path d="M9 4 3 6v14l6-2 6 2 6-2V4l-6 2-6-2Z" /><path d="M9 4v14M15 6v14" /></>,
  ticket: <><path d="M4 8a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v2a2 2 0 1 0 0 4v2a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-2a2 2 0 1 0 0-4Z" /><path d="M13 6v12" strokeDasharray="2 2" /></>,
  spark: <><path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9L12 3Z" /><path d="M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8L19 15Z" /></>,
  landmark: <><path d="M3 21h18M4 18h16M6 18v-7M10 18v-7M14 18v-7M18 18v-7M12 3 3 8h18L12 3Z" /></>,
  phone: <><rect x="7" y="2.5" width="10" height="19" rx="2" /><path d="M11 18.5h2" /></>,
  star: <><path d="m12 3 2.7 5.6 6.1.8-4.4 4.3 1 6.1-5.4-2.9-5.4 2.9 1-6.1L3.2 9.4l6.1-.8L12 3Z" /></>,
  shop: <><path d="M4 7 5.5 3h13L20 7M4 7h16v3a2.7 2.7 0 0 1-5.4 0 2.7 2.7 0 0 1-5.3 0A2.7 2.7 0 0 1 4 10V7ZM5.5 13v8h13v-8M9.5 21v-5h5v5" /></>,
  town: <><path d="M4 21V8l8-5 8 5v13M2.5 21h19M9.5 21v-6h5v6" /></>,
  pin: <><path d="M12 21s7-5.5 7-11a7 7 0 1 0-14 0c0 5.5 7 11 7 11Z" /><circle cx="12" cy="10" r="2.5" /></>,
  info: <><circle cx="12" cy="12" r="9" /><path d="M12 11v5" /><circle cx="12" cy="8" r="0.6" fill="currentColor" /></>,
  chart: <><path d="M4 20V10M10 20V4M16 20v-8M21 20H3" /></>,
  palette: <><path d="M12 21a9 9 0 1 1 9-9c0 2.5-2 3.5-4 3.5h-2.5a2.5 2.5 0 0 0-1.8 4.2c.5.8-.2 1.3-.7 1.3Z" /><circle cx="7.5" cy="10.5" r="1" fill="currentColor" /><circle cx="12" cy="7.5" r="1" fill="currentColor" /><circle cx="16.5" cy="10.5" r="1" fill="currentColor" /></>,
  handshake: <><path d="m8 12 3.5 3.5a2 2 0 0 0 3 0L21 9l-3.5-3.5a2 2 0 0 0-2.8 0L12 8.2 9.3 5.5a2 2 0 0 0-2.8 0L3 9l3.5 3.5" /><path d="m8 12-2.5 2.5a1.8 1.8 0 0 0 2.5 2.5L10 15" /></>,
  dollar: <><circle cx="12" cy="12" r="9" /><path d="M12 6v12M15.5 8.5c-.7-1-2-1.4-3.5-1.4-2 0-3.2 1-3.2 2.4 0 3.4 7 1.9 7 5 0 1.5-1.5 2.4-3.8 2.4-1.6 0-3-.6-3.7-1.7" /></>,
  wrench: <><path d="M14.5 6.5a4.2 4.2 0 0 1 5.6-4L17.5 5l1.5 3 3 .5a4.2 4.2 0 0 1-5.5 3.7L8 21a2 2 0 0 1-2.8 0l-.2-.2a2 2 0 0 1 0-2.8l8.8-8.5a4.2 4.2 0 0 1 .7-3Z" /></>,
  church: <><path d="M12 2.5v4M10 4.5h4M12 6.5 5 11v10h14V11L12 6.5ZM10 21v-5a2 2 0 0 1 4 0v5" /></>,
  bulb: <><path d="M9 18h6M10 21h4M12 3a6 6 0 0 1 3.5 10.9c-.7.5-1 1.2-1 2.1h-5c0-.9-.3-1.6-1-2.1A6 6 0 0 1 12 3Z" /></>,
  repeat: <><path d="m17 2.5 3.5 3.5L17 9.5M20.5 6H8a4 4 0 0 0-4 4v1M7 21.5 3.5 18 7 14.5M3.5 18H16a4 4 0 0 0 4-4v-1" /></>,
  install: <><path d="M12 3v11M7.5 10 12 14.5 16.5 10M4 17v2.5A1.5 1.5 0 0 0 5.5 21h13A1.5 1.5 0 0 0 20 19.5V17" /></>,
  car: <><path d="M4 16 6 8h12l2 8M4 16h16M4 16v4h2.5v-2h11v2H20v-4" /><circle cx="7.5" cy="13.5" r="1" fill="currentColor" /><circle cx="16.5" cy="13.5" r="1" fill="currentColor" /></>,
  bolt: <><path d="M13 2 4.5 13.5H11L9.5 22 19 10h-6.5L13 2Z" /></>,
  thermo: <><path d="M10 4a2 2 0 0 1 4 0v9.3a4.5 4.5 0 1 1-4 0V4Z" /><circle cx="12" cy="17.5" r="1.6" /></>,
  hammer: <><path d="m13 7 4-4 4 4-4 4M11 9 3.5 16.5a2.1 2.1 0 0 0 3 3L14 12M13 7l4 4" /></>,
  broom: <><path d="m15 3-6.5 9.5M8.5 12.5 4 21l4.5-1 2-4.5M8.5 12.5l4 3" /></>,
  leaf: <><path d="M5 19C5 10 11 4.5 20 4c.5 9-5 15-14 15M5 19c3-6 7-9.5 11-11" /></>,
  home: <><path d="M4 11l8-7 8 7M6 9.5V20h12V9.5M10 20v-5h4v5" /></>,
  scissors: <><circle cx="6" cy="7" r="2.5" /><circle cx="6" cy="17" r="2.5" /><path d="M8 8.5 20 19M8 15.5 20 5" /></>,
  paw: <><circle cx="7" cy="8" r="1.8" /><circle cx="12" cy="6" r="1.8" /><circle cx="17" cy="8" r="1.8" /><path d="M12 11c3.2 0 5.5 2.6 5.5 5.2 0 2-1.6 3.3-3.6 3-1-.2-2.8-.2-3.8 0-2 .3-3.6-1-3.6-3C6.5 13.6 8.8 11 12 11Z" /></>,
  shield: <><path d="M12 21c-5-3-8-7-8-12V5l8-2 8 2v4c0 5-3 9-8 12ZM8.5 12l2.5 2.5 4.5-5" /></>,
  camera: <><rect x="3" y="7" width="18" height="13" rx="2" /><path d="M8 7l1.5-3h5L16 7" /><circle cx="12" cy="13.5" r="3.5" /></>,
  ring: <><circle cx="12" cy="15" r="5.5" /><path d="m9 6 3-3.5L15 6l-3 3.5L9 6Z" /></>,
  scale: <><path d="M12 3v18M6 21h12M12 6H5m7 0h7M5 6l-2.5 6a3.5 3.5 0 0 0 5 0L5 6Zm14 0-2.5 6a3.5 3.5 0 0 0 5 0L19 6Z" /></>,
  receipt: <><path d="M6 3h12v18l-2-1.5L14 21l-2-1.5L10 21l-2-1.5L6 21V3ZM9 8h6M9 12h6" /></>,
  heart: <><path d="M12 20.5S4 15.5 4 9.8A4.6 4.6 0 0 1 12 7a4.6 4.6 0 0 1 8 2.8c0 5.7-8 10.7-8 10.7Z" /></>,
  book: <><path d="M5 4a2 2 0 0 1 2-2h13v18H7a2 2 0 0 0-2 2V4ZM5 20a2 2 0 0 1 2-2h13" /></>,
  flower: <><circle cx="12" cy="9" r="2.2" /><path d="M12 6.8V4a2 2 0 0 1 4 0M14 10.5l2.5 1.5a2 2 0 0 1-2 3.4M10 10.5 7.5 12a2 2 0 0 0 2 3.4M12 11.2V21" /></>,
  toolbox: <><rect x="3" y="8" width="18" height="12" rx="2" /><path d="M9 8V6a3 3 0 0 1 6 0v2M3 13h18M10 13v3h4v-3" /></>,
  key: <><circle cx="8" cy="14" r="4.5" /><path d="m11.5 10.5 8-8M16 6l3 3M13.5 8.5l2.5 2.5" /></>,
  reservations: <><rect x="4" y="5" width="16" height="15" rx="2" /><path d="M4 10h16M8 3v4M16 3v4" /></>,
  accessible: <><circle cx="13" cy="4" r="1.8" /><path d="M13 7v5h5l2 5M13 10H9.5M15.5 15.5a5 5 0 1 1-6.8-4.6" /></>,
};

export type IconName = keyof typeof PATHS;

export function LineIcon({ name, size = 20 }: { name: string; size?: number }) {
  const p = PATHS[name];
  if (!p) return null;
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7"
      strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ flexShrink: 0, display: 'block' }}>
      {p}
    </svg>
  );
}

// Square tile wrapper for feature/quick-link icons.
export function IconTile({ name, size = 30 }: { name: string; size?: number }) {
  return (
    <span style={{
      width: 56, height: 56, display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
      background: '#F2F5F8', color: '#1B2A4A', border: '1.5px solid #1B2A4A', borderTop: '4px solid #9A4E20',
      borderRadius: 10, boxSizing: 'border-box',
    }}>
      <LineIcon name={name} size={size} />
    </span>
  );
}
