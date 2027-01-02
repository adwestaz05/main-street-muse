import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://emaiclyptntlpgdpolzu.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImVtYWljbHlwdG50bHBnZHBvbHp1Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTgxNTE4MDEsImV4cCI6MjExMzcyNzgwMX0.ULHAAguTJwfqgDzO_5Z3bivTu6Yp0FnS4blrGmAF4vc';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Public business columns — NEVER add owner_email, email, or
// edit_token_hash here. The /add contact email is private (owner_email)
// and must never be selected for, or shown on, public pages.
// Anon reads use this explicit list so the P1 column-revoke SQL can run
// without breaking the site. EXT adds columns from pending migrations;
// callers that need them retry with the base list on error.
export const BUSINESS_COLUMNS =
  'id,slug,name,town,category,listing_type,description,story,hours,phone,website,lat,lng,accessible,accessibility_notes,family_friendly,vegetarian,vegan,gluten_free,alcohol,happy_hour,music,dancing,outdoor_seating,pet_friendly,wifi,parking,gift_cards,reservations,locally_owned,special,menu_items,template,accent_color,font_style,tier,approved,service_area,coupon_enabled,coupon_expires_days,coupon_max_redemptions,created_at';
export const BUSINESS_COLUMNS_EXT = BUSINESS_COLUMNS + ',section_order,special_photo_url,access_source,access_checked_at,address';
