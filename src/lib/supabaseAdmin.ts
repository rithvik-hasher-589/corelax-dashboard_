import { createClient } from "@supabase/supabase-js";
import { Database } from "@/types/supabase";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;

if (!supabaseUrl || !supabaseServiceKey) {
  throw new Error("Missing Supabase environment variables for admin client");
}

export const createAdminClient = createClient<Database>(
  supabaseUrl,
  supabaseServiceKey,
  {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  }
);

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