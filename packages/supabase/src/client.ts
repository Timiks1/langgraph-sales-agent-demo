import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import type { Database } from './types/database.js';
import { success, failure, type Result } from '@sales-agent/shared';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type TypedSupabaseClient = SupabaseClient<any>;

/**
 * Create Supabase client from environment variables
 */
export function createSupabaseClientFromEnv(): Result<TypedSupabaseClient> {
  const url = process.env['SUPABASE_URL'];
  const key = process.env['SUPABASE_SERVICE_ROLE_KEY'];

  if (!url || !key) {
    return failure(
      new Error(
        'Missing required environment variables: SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY'
      )
    );
  }

  try {
    const client = createClient<Database>(url, key, {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    });

    return success(client);
  } catch (error) {
    return failure(error as Error);
  }
}
