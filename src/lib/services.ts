// Service providers: trades that often have no storefront. They live in the
// /services directory (call/text first), not as map pins.
export const TRADES: { category: string; icon: string }[] = [
  { category: 'Plumber', icon: 'wrench' },
  { category: 'Mechanic / Auto', icon: 'car' },
  { category: 'Electrician', icon: 'bolt' },
  { category: 'HVAC', icon: 'thermo' },
  { category: 'Handyman', icon: 'hammer' },
  { category: 'Cleaning', icon: 'broom' },
  { category: 'Landscaping / Snow', icon: 'leaf' },
  { category: 'Contractor / Remodel', icon: 'home' },
  { category: 'Salon / Barber', icon: 'scissors' },
  { category: 'Pet Services', icon: 'paw' },
  { category: 'Towing / Roadside', icon: 'car' },
  { category: 'Real Estate Agent', icon: 'home' },
  { category: 'Insurance / Financial', icon: 'shield' },
  { category: 'Spa / Massage', icon: 'heart' },
  { category: 'Tours / Guides', icon: 'spark' },
  { category: 'Photography', icon: 'camera' },
  { category: 'Wedding / Events', icon: 'ring' },
  { category: 'Fitness / Yoga', icon: 'heart' },
  { category: 'Property Management', icon: 'key' },
  { category: 'Mortgage / Lending', icon: 'landmark' },
  { category: 'Attorney / Legal', icon: 'scale' },
  { category: 'Accountant / Tax', icon: 'receipt' },
  { category: 'Dentist / Health', icon: 'heart' },
  { category: 'Veterinarian', icon: 'paw' },
  { category: 'Childcare', icon: 'heart' },
  { category: 'Lessons / Tutoring', icon: 'book' },
  { category: 'Florist / Gifts', icon: 'flower' },
  { category: 'Other Services', icon: 'toolbox' },
];
export const TRADE_CATEGORIES = TRADES.map((t) => t.category);
export const tradeIcon = (category?: string | null) =>
  TRADES.find((t) => t.category === category)?.icon || 'toolbox';
export const isService = (b: any) =>
  b?.listing_type === 'service' || TRADE_CATEGORIES.includes(b?.category || '');
