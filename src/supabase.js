import { createClient } from '@supabase/supabase-js'

// Shared Supabase client used for authentication, database, and storage.
// The URL and publishable key come from Vite environment variables.
export const supabase = createClient(
  import.meta.env.VITE_SUPABASE_URL,
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY
)