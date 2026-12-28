import "server-only";

import { createServerClient } from "@supabase/ssr";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";

export type SupabaseConfig = { url: string; key: string };

/** Browser-safe client credentials (used for owner auth via cookies). */
export function getPublicSupabaseConfig(): SupabaseConfig | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const key = (
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ??
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
  )?.trim();
  return url && key ? { url, key } : null;
}

/** Server-only credentials (bypass RLS — never send to the browser). */
export function getAdminSupabaseConfig(): SupabaseConfig | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const key = (
    process.env.SUPABASE_SERVICE_ROLE_KEY ?? process.env.SUPABASE_SECRET_KEY
  )?.trim();
  return url && key ? { url, key } : null;
}

export function isOwnerAuthConfigured(): boolean {
  return getPublicSupabaseConfig() !== null;
}

/** True when both the public and server Supabase keys are present. */
export function isBookingBackendConfigured(): boolean {
  return getPublicSupabaseConfig() !== null && getAdminSupabaseConfig() !== null;
}

let cachedAdmin: SupabaseClient | null | undefined;

/**
 * Service-role client for public booking writes and availability lookups.
 * Returns null when Supabase is not configured yet.
 */
export function createAdminClient(): SupabaseClient | null {
  if (cachedAdmin !== undefined) return cachedAdmin;
  const config = getAdminSupabaseConfig();
  cachedAdmin = config
    ? createClient(config.url, config.key, {
        auth: {
          persistSession: false,
          autoRefreshToken: false,
          detectSessionInUrl: false,
        },
      })
    : null;
  return cachedAdmin;
}

/**
 * Cookie-based Supabase client for the owner's authenticated session.
 * RLS policies in Supabase restrict what this client can read or update.
 */
export async function createSupabaseServerClient(): Promise<SupabaseClient | null> {
  const config = getPublicSupabaseConfig();
  if (!config) return null;
  const cookieStore = await cookies();

  return createServerClient(config.url, config.key, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          for (const { name, value, options } of cookiesToSet) {
            cookieStore.set(name, value, options);
          }
        } catch {
          // Server Components cannot set cookies. The proxy refreshes the
          // session on navigation, so this is safe to ignore.
        }
      },
    },
  });
}
