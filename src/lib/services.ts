// Service providers: trades that often have no storefront. They live in the
// /services directory (call/text first), not as map pins.
export const TRADES: { category: string; icon: string }[] = [
  { category: 'Plumber', icon: '🔧' },
  { category: 'Mechanic / Auto', icon: '🚗' },
  { category: 'Electrician', icon: '⚡' },
  { category: 'HVAC', icon: '🌡️' },
  { category: 'Handyman', icon: '🔨' },
  { category: 'Cleaning', icon: '🧹' },
  { category: 'Landscaping / Snow', icon: '🌿' },
  { category: 'Contractor / Remodel', icon: '🏠' },
  { category: 'Salon / Barber', icon: '✂️' },
  { category: 'Pet Services', icon: '🐾' },
  { category: 'Towing / Roadside', icon: '🛻' },
  { category: 'Real Estate Agent', icon: '🏡' },
  { category: 'Insurance / Financial', icon: '🛡️' },
  { category: 'Spa / Massage', icon: '💆' },
  { category: 'Tours / Guides', icon: '👻' },
  { category: 'Photography', icon: '📷' },
  { category: 'Wedding / Events', icon: '💍' },
  { category: 'Fitness / Yoga', icon: '🧘' },
  { category: 'Property Management', icon: '🔑' },
  { category: 'Mortgage / Lending', icon: '🏦' },
  { category: 'Attorney / Legal', icon: '⚖️' },
  { category: 'Accountant / Tax', icon: '🧾' },
  { category: 'Dentist / Health', icon: '🩺' },
  { category: 'Veterinarian', icon: '🐴' },
  { category: 'Childcare', icon: '🧸' },
  { category: 'Lessons / Tutoring', icon: '🎻' },
  { category: 'Florist / Gifts', icon: '💐' },
  { category: 'Other Services', icon: '🧰' },
];
export const TRADE_CATEGORIES = TRADES.map((t) => t.category);
export const tradeIcon = (category?: string | null) =>
  TRADES.find((t) => t.category === category)?.icon || '🧰';
export const isService = (b: any) =>
  b?.listing_type === 'service' || TRADE_CATEGORIES.includes(b?.category || '');
