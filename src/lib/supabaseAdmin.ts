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
type UntypedQueryError = { message: string; code?: string }

type UntypedQueryResult<T> = {
  data: T[] | null
  error: UntypedQueryError | null
  count?: number | null
}

type UntypedSingleResult<T> = {
  data: T | null
  error: UntypedQueryError | null
}

type UntypedQueryBuilder<T> = PromiseLike<UntypedQueryResult<T>> & {
  select: (
    columns?: string,
    options?: { count?: 'exact' | 'planned' | 'estimated' }
  ) => UntypedQueryBuilder<T>
  insert: (values: Partial<T> | Partial<T>[]) => UntypedQueryBuilder<T>
  update: (values: Partial<T>) => UntypedQueryBuilder<T>
  delete: () => UntypedQueryBuilder<T>
  eq: (
    column: string,
    value: string | number | boolean | null
  ) => UntypedQueryBuilder<T>
  in: (column: string, values: Array<string | number>) => UntypedQueryBuilder<T>
  gte: (column: string, value: string | number) => UntypedQueryBuilder<T>
  lte: (column: string, value: string | number) => UntypedQueryBuilder<T>
  lt: (column: string, value: string | number) => UntypedQueryBuilder<T>
  order: (
    column: string,
    options?: { ascending?: boolean }
  ) => UntypedQueryBuilder<T>
  limit: (count: number) => UntypedQueryBuilder<T>
  single: () => Promise<UntypedSingleResult<T>>
  maybeSingle: () => Promise<UntypedSingleResult<T>>
}

export function queryUntypedTable<T = unknown>(tableName: string) {
  return (createAdminClient as unknown as {
    from: (table: string) => UntypedQueryBuilder<T>
  }).from(tableName)
}
