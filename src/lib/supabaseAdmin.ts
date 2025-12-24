import { createClient } from "@supabase/supabase-js";
import { Database } from "@/types/supabase";

const supabaseUrl = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

const finalUrl = supabaseUrl || 'https://placeholder.supabase.co';
const finalKey = supabaseServiceKey || 'placeholder-service-key';

if (!supabaseUrl || !supabaseServiceKey) {
  // Log helpful guidance but do not throw during module import to avoid crashing the server
  // The real service role key is required for admin operations; ensure you set it in production.
  console.error('⚠️ Missing Supabase admin environment variables. Admin client is created with placeholder values.');
  console.error('Set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in your environment for production.');
}

export const createAdminClient = createClient<Database>(finalUrl, finalKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false,
  },
});
