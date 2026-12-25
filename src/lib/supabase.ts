import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://emaiclyptntlpgdpolzu.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImVtYWljbHlwdG50bHBnZHBvbHp1Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTgxNTE4MDEsImV4cCI6MjExMzcyNzgwMX0.ULHAAguTJwfqgDzO_5Z3bivTu6Yp0FnS4blrGmAF4vc';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
