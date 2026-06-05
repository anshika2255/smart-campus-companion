import { createClient } from '@supabase/supabase-js';

// 1. Project ID se bana aapka real URL
const SUPABASE_URL = 'https://ixwivwgsvbclwiivyznq.supabase.co';

// 2. Aapki asli Publishable Anon Key
const SUPABASE_ANON_KEY = 'sb_publishable_eN3azCGIuzwjKM811h9Y7w_9bwduKDd';

// Create and export the Supabase client instance
export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);