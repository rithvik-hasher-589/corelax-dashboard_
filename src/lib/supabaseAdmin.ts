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

// Type-safe helper for querying tables not in generated types
// This is better than using 'as any' everywhere
export function queryUntypedTable<T = unknown>(
  tableName: string
) {
  // We know the table exists, but TypeScript doesn't
  // This is a type-safe wrapper that still enforces the result type
  return (createAdminClient as unknown as {
    from: (table: string) => {
      select: (columns: string) => {
        gte: (column: string, value: string) => {
          lte: (column: string, value: string) => Promise<{
            data: T[] | null;
            error: { message: string; code?: string } | null;
          }>;
        };
        in: (column: string, values: string[]) => Promise<{
          data: T[] | null;
          error: { message: string; code?: string } | null;
        }>;
        eq: (column: string, value: string) => {
          gte: (column: string, value: string) => {
            lte: (column: string, value: string) => Promise<{
              data: T[] | null;
              error: { message: string; code?: string } | null;
            }>;
          };
        };
      };
    };
  }).from(tableName);
}
