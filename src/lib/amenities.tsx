import React from 'react';

// Amenities with sophisticated line icons (no cartoon emoji).
export const AMENITIES: { key: string; label: string; path: React.ReactNode }[] = [
  { key: 'accessible', label: 'Accessible entrance', path: <><circle cx="13" cy="4" r="1.8" /><path d="M13 7v5h5l2 5M13 10H9.5M15.5 15.5a5 5 0 1 1-6.8-4.6" /></> },
  { key: 'family_friendly', label: 'Family / kid friendly', path: <><circle cx="9" cy="8" r="3" /><circle cx="17" cy="10" r="2.2" /><path d="M3.5 20c.6-3.2 2.8-5 5.5-5s4.9 1.8 5.5 5M15.5 15.4c2.3.2 4 1.8 4.5 4.6" /></> },
  { key: 'vegetarian', label: 'Vegetarian options', path: <><path d="M5 19C5 10 11 4.5 20 4c.5 9-5 15-14 15M5 19c3-6 7-9.5 11-11" /></> },
  { key: 'gluten_free', label: 'Gluten-free options', path: <><path d="M12 21V9M12 9C12 6 10 4 7 4c0 3 2 5 5 5ZM12 9c0-3 2-5 5-5 0 3-2 5-5 5ZM12 14c0-3-2-5-5-5 0 3 2 5 5 5ZM12 14c0-3 2-5 5-5 0 3-2 5-5 5Z" /><path d="M4 4l16 16" /></> },
  { key: 'vegan', label: 'Vegan options', path: <><path d="M12 21c-5-3-8-7-8-12V5l8-2 8 2v4c0 5-3 9-8 12ZM8.5 12l2.5 2.5 4.5-5" /></> },
  { key: 'alcohol', label: 'Serves alcohol', path: <><path d="M7 3h10l-1 7a4 4 0 0 1-8 0L7 3ZM12 14v6M8.5 21h7" /></> },
  { key: 'happy_hour', label: 'Happy hour', path: <><circle cx="12" cy="12" r="8.5" /><path d="M12 7v5l3.5 2" /></> },
  { key: 'music', label: 'Live music', path: <><path d="M9 18V6l10-2v11" /><circle cx="6.5" cy="18" r="2.5" /><circle cx="16.5" cy="15" r="2.5" /></> },
  { key: 'dancing', label: 'Dancing', path: <><circle cx="13" cy="4.5" r="1.8" /><path d="M13 7l-3 4 3 3-1 7M10 11l-4 2M13 8l4-2M13 14l4 3" /></> },
  { key: 'outdoor_seating', label: 'Outdoor seating', path: <><path d="M12 3v10M5 13a7 7 0 0 1 14 0H5ZM8 21h8M12 13v8" /></> },
  { key: 'pet_friendly', label: 'Pet friendly', path: <><circle cx="7" cy="8" r="1.8" /><circle cx="12" cy="6" r="1.8" /><circle cx="17" cy="8" r="1.8" /><path d="M12 11c3.2 0 5.5 2.6 5.5 5.2 0 2-1.6 3.3-3.6 3-1-.2-2.8-.2-3.8 0-2 .3-3.6-1-3.6-3C6.5 13.6 8.8 11 12 11Z" /></> },
  { key: 'wifi', label: 'Free Wi-Fi', path: <><path d="M3 10a13 13 0 0 1 18 0M6 13.5a8.5 8.5 0 0 1 12 0M9 17a4.5 4.5 0 0 1 6 0" /><circle cx="12" cy="20" r="1" fill="currentColor" /></> },
  { key: 'parking', label: 'Parking nearby', path: <><rect x="4" y="4" width="16" height="16" rx="3" /><path d="M10 17V7h3.5a3 3 0 0 1 0 6H10" /></> },
  { key: 'gift_cards', label: 'Gift cards', path: <><rect x="3" y="7" width="18" height="12" rx="2" /><path d="M3 11h18M7 15h4" /></> },
  { key: 'reservations', label: 'Reservations', path: <><rect x="4" y="5" width="16" height="15" rx="2" /><path d="M4 10h16M8 3v4M16 3v4" /></> },
  { key: 'locally_owned', label: 'Locally owned', path: <><path d="M4 11l8-7 8 7M6 9.5V20h12V9.5M10 20v-5h4v5" /></> },
];

export function AmenityIcon({ amenityKey, size = 17 }: { amenityKey: string; size?: number }) {
  const a = AMENITIES.find((x) => x.key === amenityKey);
  if (!a) return null;
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7"
      strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ flexShrink: 0 }}>
      {a.path}
    </svg>
  );
}
